import { CanActivate, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// TEMPORARY, until Sprint 3 adds the real login check.
// Closed by default: admin routes only work where ALLOW_UNPROTECTED_ADMIN=true
// is set (a developer's computer), and never in production.
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(): boolean {
    const allowed =
      this.config.get<string>('ALLOW_UNPROTECTED_ADMIN') === 'true' &&
      this.config.get<string>('NODE_ENV') !== 'production';

    if (!allowed) {
      throw new ForbiddenException('Admin access is not available');
    }
    return true;
  }
}
