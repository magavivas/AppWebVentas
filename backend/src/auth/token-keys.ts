import { ConfigService } from '@nestjs/config';
import { createRemoteJWKSet, JWTVerifyGetKey } from 'jose';

// Public keys that verify the tokens signed by Supabase Auth
export const TOKEN_KEYS = Symbol('TOKEN_KEYS');

export const tokenKeysProvider = {
  provide: TOKEN_KEYS,
  inject: [ConfigService],
  // Keys are downloaded on first use and cached. null when not configured.
  useFactory: (config: ConfigService): JWTVerifyGetKey | null => {
    const url = config.get<string>('SUPABASE_URL');
    return url
      ? createRemoteJWKSet(new URL('/auth/v1/.well-known/jwks.json', url))
      : null;
  },
};
