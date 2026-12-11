import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';

export const SUPABASE_URL = 'https://test.supabase.co';
export const ADMIN_ID = '9b2d6f0e-6c1a-4f7d-8a2e-1c5b7d9e0f11';

// Test environment for a configured login
export const AUTH_ENV = { SUPABASE_URL, ADMIN_USER_ID: ADMIN_ID };

// A local key pair that plays the role of Supabase Auth
export async function createTestAuth() {
  const { publicKey, privateKey } = await generateKeyPair('ES256');
  const keys = createLocalJWKSet({ keys: [await exportJWK(publicKey)] });

  const sign = ({
    sub = ADMIN_ID,
    issuer = `${SUPABASE_URL}/auth/v1`,
    audience = 'authenticated',
    expires = '1h' as string | number,
  } = {}) =>
    new SignJWT()
      .setProtectedHeader({ alg: 'ES256' })
      .setSubject(sub)
      .setIssuer(issuer)
      .setAudience(audience)
      .setExpirationTime(expires)
      .sign(privateKey);

  return { keys, sign };
}
