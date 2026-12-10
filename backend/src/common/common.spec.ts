import { ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Prisma } from '../generated/prisma/client.js';
import { AdminGuard } from './admin.guard.js';
import { PaginationQueryDto, toSkipTake } from './pagination.js';
import { toHttpException } from './prisma-exception.filter.js';
import { slugify } from './slugify.js';

describe('slugify', () => {
  it('removes accents, symbols and extra dashes', () => {
    expect(slugify('  Buzos & Camperas ')).toBe('buzos-camperas');
    expect(slugify('Niñas Algodón')).toBe('ninas-algodon');
    expect(slugify('!!!')).toBe('');
  });
});

describe('pagination', () => {
  it('has defaults and calculates the offset', () => {
    expect(toSkipTake(new PaginationQueryDto())).toEqual({ skip: 0, take: 12 });
    const query = plainToInstance(PaginationQueryDto, {
      page: '3',
      limit: '10',
    });
    expect(toSkipTake(query)).toEqual({ skip: 20, take: 10 });
  });

  it('rejects out of range values', async () => {
    const query = plainToInstance(PaginationQueryDto, {
      page: '0',
      limit: '500',
    });
    const errors = await validate(query);
    expect(errors.map((error) => error.property)).toEqual(['page', 'limit']);
  });
});

describe('database errors', () => {
  const error = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('x', {
      code,
      clientVersion: 'test',
    });

  it('maps duplicates to 409 and missing records to 404', () => {
    expect(toHttpException(error('P2002'))?.getStatus()).toBe(409);
    expect(toHttpException(error('P2025'))?.getStatus()).toBe(404);
    expect(toHttpException(error('P9999'))).toBeNull();
  });
});

describe('AdminGuard', () => {
  const guard = (env: Record<string, string>) =>
    new AdminGuard({
      get: (key: string) => env[key],
    } as unknown as ConfigService);

  it('is closed by default and always in production', () => {
    expect(() => guard({}).canActivate()).toThrow(ForbiddenException);
    expect(() =>
      guard({
        ALLOW_UNPROTECTED_ADMIN: 'true',
        NODE_ENV: 'production',
      }).canActivate(),
    ).toThrow(ForbiddenException);
  });

  it('opens only when explicitly allowed', () => {
    expect(guard({ ALLOW_UNPROTECTED_ADMIN: 'true' }).canActivate()).toBe(true);
  });
});
