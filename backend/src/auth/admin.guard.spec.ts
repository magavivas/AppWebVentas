import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SignJWT, UnsecuredJWT } from 'jose';
import { AUTH_ENV, createTestAuth } from '../../test/support/auth.js';
import { AdminGuard } from './admin.guard.js';

describe('AdminGuard', () => {
  let auth: Awaited<ReturnType<typeof createTestAuth>>;

  beforeAll(async () => {
    auth = await createTestAuth();
  });

  const check = (
    authorization?: string,
    env: Record<string, string> = AUTH_ENV,
  ) =>
    new AdminGuard(
      { get: (key: string) => env[key] } as unknown as ConfigService,
      auth.keys,
    ).canActivate({
      switchToHttp: () => ({
        getRequest: () => ({ headers: { authorization } }),
      }),
    } as unknown as ExecutionContext);

  const status = (code: number) => ({ status: code });

  it('lets the administrator in', async () => {
    await expect(check(`Bearer ${await auth.sign()}`)).resolves.toBe(true);
  });

  it('answers 401 without a bearer token', async () => {
    await expect(check()).rejects.toMatchObject(status(401));
    await expect(check('Basic abc')).rejects.toMatchObject(status(401));
    await expect(check('Bearer not-a-token')).rejects.toMatchObject(
      status(401),
    );
  });

  it.each([
    ['expired', { expires: Math.floor(Date.now() / 1000) - 60 }],
    ['from another issuer', { issuer: 'https://other.supabase.co/auth/v1' }],
    ['for another audience', { audience: 'anon' }],
  ])('answers 401 to a token %s', async (_, claims) => {
    await expect(
      check(`Bearer ${await auth.sign(claims)}`),
    ).rejects.toMatchObject(status(401));
  });

  it('answers 401 to a tampered, forged or unsigned token', async () => {
    const [header, , signature] = (await auth.sign()).split('.');
    const [, payload] = (await auth.sign({ sub: 'someone' })).split('.');
    const otherKey = await (await createTestAuth()).sign();
    const sharedSecret = await new SignJWT()
      .setProtectedHeader({ alg: 'HS256' })
      .sign(new TextEncoder().encode('a'.repeat(32)));
    const unsigned = new UnsecuredJWT().encode();

    for (const token of [
      `${header}.${payload}.${signature}`,
      otherKey,
      sharedSecret,
      unsigned,
    ]) {
      await expect(check(`Bearer ${token}`)).rejects.toMatchObject(status(401));
    }
  });

  it('answers 403 to another user', async () => {
    const token = await auth.sign({ sub: 'another-user' });
    await expect(check(`Bearer ${token}`)).rejects.toMatchObject(status(403));
  });

  it('stays closed when the configuration is incomplete', async () => {
    const header = `Bearer ${await auth.sign()}`;
    await expect(check(header, {})).rejects.toMatchObject(status(403));
    await expect(
      check(header, { SUPABASE_URL: AUTH_ENV.SUPABASE_URL }),
    ).rejects.toMatchObject(status(403));
  });
});
