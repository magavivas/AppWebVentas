import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { jwtVerify, type JWTVerifyGetKey } from 'jose';
import { TOKEN_KEYS } from './token-keys.js';

// Only the administrator passes. Closed if the configuration is incomplete.
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    @Inject(TOKEN_KEYS) private readonly keys: JWTVerifyGetKey | null,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const url = this.config.get<string>('SUPABASE_URL');
    const adminId = this.config.get<string>('ADMIN_USER_ID');
    if (!url || !adminId || !this.keys) {
      throw new ForbiddenException('Admin access is not configured');
    }

    const request = context.switchToHttp().getRequest<Request>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing token');
    }

    const userId = await this.verify(token, new URL('/auth/v1', url).href);
    if (userId !== adminId) {
      throw new ForbiddenException('This user is not the administrator');
    }
    return true;
  }

  private async verify(token: string, issuer: string) {
    try {
      const { payload } = await jwtVerify(token, this.keys!, {
        issuer,
        audience: 'authenticated',
        algorithms: ['ES256', 'RS256'],
        requiredClaims: ['exp', 'sub'],
      });
      return payload.sub;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
