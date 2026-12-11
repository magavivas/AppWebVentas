import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { TOKEN_KEYS } from '../src/auth/token-keys.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { Prisma } from '../src/generated/prisma/client.js';

import { AUTH_ENV, createTestAuth } from './support/auth.js';

const ID = '3f0c8f52-0d3a-4a53-9a0e-0d5f5b7f1a11';

describe('Categories (e2e)', () => {
  let app: INestApplication<App>;
  const env: Record<string, string> = {};
  const category = {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  let auth: Awaited<ReturnType<typeof createTestAuth>>;
  let token: string;

  const anonymous = () => request(app.getHttpServer());
  // Requests of the logged in administrator
  const http = () =>
    request.agent(app.getHttpServer()).set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    auth = await createTestAuth();
    token = await auth.sign();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ category })
      .overrideProvider(ConfigService)
      .useValue({ get: (key: string) => env[key] })
      .overrideProvider(TOKEN_KEYS)
      .useValue(auth.keys)
      .compile();

    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.resetAllMocks();
    Object.assign(env, AUTH_ENV);
  });

  it('lists only active categories to the public, without a login', async () => {
    category.findMany.mockResolvedValue([]);

    await http().get('/api/v1/categories').expect(200, []);
    expect(category.findMany.mock.calls[0][0].where).toEqual({ active: true });
  });

  it('answers 401 to every admin route without a token', async () => {
    await anonymous().get('/api/v1/admin/categories').expect(401);
    await anonymous()
      .post('/api/v1/categories')
      .send({ name: 'A' })
      .expect(401);
    await anonymous().patch(`/api/v1/categories/${ID}`).send({}).expect(401);
    await anonymous().delete(`/api/v1/categories/${ID}`).expect(401);
    expect(category.create).not.toHaveBeenCalled();
  });

  it('answers 403 to a user who is not the administrator', async () => {
    await anonymous()
      .get('/api/v1/admin/categories')
      .set('Authorization', `Bearer ${await auth.sign({ sub: 'someone' })}`)
      .expect(403);
  });

  it('returns the product count to the admin', async () => {
    category.findMany.mockResolvedValue([{ id: ID, _count: { products: 2 } }]);

    await http()
      .get('/api/v1/admin/categories')
      .expect(200, [{ id: ID, productCount: 2 }]);
  });

  it('creates a category with a trimmed name and a free slug', async () => {
    category.findFirst.mockResolvedValue(null);
    category.findUnique
      .mockResolvedValueOnce({ id: 'other' })
      .mockResolvedValue(null);
    category.create.mockImplementation(({ data }) => Promise.resolve(data));

    await http()
      .post('/api/v1/categories')
      .send({ name: '  Jeans ' })
      .expect(201, { name: 'Jeans', slug: 'jeans-2' });
  });

  it.each([
    ['an empty name', { name: '   ' }],
    ['a name without letters', { name: '!!!' }],
    ['a null name', { name: null }],
    ['a negative order', { name: 'A', displayOrder: -1 }],
    ['an unknown field', { name: 'A', slug: 'mine' }],
  ])('rejects %s', async (_case, body) => {
    await http().post('/api/v1/categories').send(body).expect(400);
    expect(category.create).not.toHaveBeenCalled();
  });

  it('rejects a repeated name with 409', async () => {
    category.findFirst.mockResolvedValue({ id: 'other' });

    await http().post('/api/v1/categories').send({ name: 'jeans' }).expect(409);
  });

  it('keeps the slug when renaming', async () => {
    category.findFirst.mockResolvedValue(null);
    category.update.mockResolvedValue({});

    await http()
      .patch(`/api/v1/categories/${ID}`)
      .send({ name: 'Pantalones' })
      .expect(200);
    expect(category.update.mock.calls[0][0].data).toEqual({
      name: 'Pantalones',
    });
  });

  it('answers 404 for a missing category and 400 for a bad id', async () => {
    category.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('x', {
        code: 'P2025',
        clientVersion: 'test',
      }),
    );
    category.findUnique.mockResolvedValue(null);

    await http()
      .patch(`/api/v1/categories/${ID}`)
      .send({ active: false })
      .expect(404);
    await http().delete(`/api/v1/categories/${ID}`).expect(404);
    await http().delete('/api/v1/categories/123').expect(400);
  });

  it('does not delete a category that has products', async () => {
    category.findUnique.mockResolvedValue({ _count: { products: 1 } });

    await http().delete(`/api/v1/categories/${ID}`).expect(409);
    expect(category.delete).not.toHaveBeenCalled();
  });

  it('deletes an empty category', async () => {
    category.findUnique.mockResolvedValue({ _count: { products: 0 } });

    await http().delete(`/api/v1/categories/${ID}`).expect(204);
    expect(category.delete).toHaveBeenCalledWith({ where: { id: ID } });
  });
});
