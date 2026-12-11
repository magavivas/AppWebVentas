import { INestApplication, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { TOKEN_KEYS } from '../src/auth/token-keys.js';
import { PrismaService } from '../src/database/prisma.service.js';

import { StorageService } from '../src/storage/storage.service.js';
import { AUTH_ENV, createTestAuth } from './support/auth.js';

const ID = '3f0c8f52-0d3a-4a53-9a0e-0d5f5b7f1a11';
const CATEGORY_ID = '9b2d7c1e-5f4a-4b8e-8c3d-1a2b3c4d5e6f';
const record = {
  id: ID,
  name: 'Jean',
  description: '',
  color: '',
  price: 2500000,
  categoryId: CATEGORY_ID,
  status: 'DRAFT',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  category: { id: CATEGORY_ID, name: 'Jeans', slug: 'jeans' },
  images: [],
  variants: [],
};
const valid = { name: 'Jean', price: 2500000, categoryId: CATEGORY_ID };

describe('Products admin (e2e)', () => {
  let app: INestApplication<App>;
  const env: Record<string, string> = {};
  const product = {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  const category = { findUnique: vi.fn() };
  const storage = { removeFolder: vi.fn(), publicUrl: vi.fn() };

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
      .useValue({ product, category })
      .overrideProvider(ConfigService)
      .useValue({ get: (key: string) => env[key] })
      .overrideProvider(TOKEN_KEYS)
      .useValue(auth.keys)
      .overrideProvider(StorageService)
      .useValue(storage)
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
    category.findUnique.mockResolvedValue({ id: CATEGORY_ID });
  });

  it('answers 401 to every admin route without a token', async () => {
    await anonymous().get('/api/v1/admin/products').expect(401);
    await anonymous().get(`/api/v1/admin/products/${ID}`).expect(401);
    await anonymous().post('/api/v1/products').send(valid).expect(401);
    await anonymous().patch(`/api/v1/products/${ID}`).send({}).expect(401);
    await anonymous().delete(`/api/v1/products/${ID}`).expect(401);
    await anonymous()
      .patch(`/api/v1/products/${ID}/variants`)
      .send({ variants: [] })
      .expect(401);
    await anonymous()
      .patch(`/api/v1/products/${ID}/status`)
      .send({})
      .expect(401);
  });

  it('answers 403 to a user who is not the administrator', async () => {
    await anonymous()
      .get('/api/v1/admin/products')
      .set('Authorization', `Bearer ${await auth.sign({ sub: 'someone' })}`)
      .expect(403);
  });

  it('saves the color trimmed, and an empty one removes it', async () => {
    product.create.mockResolvedValue(record);
    product.update.mockResolvedValue(record);

    await http()
      .post('/api/v1/products')
      .send({ ...valid, color: '  Celeste ' })
      .expect(201);
    expect(product.create.mock.calls[0][0].data.color).toBe('Celeste');

    await http()
      .patch(`/api/v1/products/${ID}`)
      .send({ color: '' })
      .expect(200);
    expect(product.update.mock.calls[0][0].data).toEqual({ color: '' });
  });

  it('rejects a color that is too long or null', async () => {
    await http()
      .post('/api/v1/products')
      .send({ ...valid, color: 'a'.repeat(41) })
      .expect(400);
    await http()
      .patch(`/api/v1/products/${ID}`)
      .send({ color: null })
      .expect(400);
  });

  it('lists with filters, order and pages', async () => {
    product.findMany.mockResolvedValue([record]);
    product.count.mockResolvedValue(11);

    const response = await http()
      .get(
        '/api/v1/admin/products?status=DRAFT&category=jeans&search=%20je%20&sort=price_asc&page=2&limit=5',
      )
      .expect(200);

    expect(response.body).toMatchObject({ page: 2, limit: 5, total: 11 });
    expect(response.body.items[0].status).toBe('DRAFT');
    expect(response.body.items[0]).not.toHaveProperty('categoryId');
    expect(product.findMany.mock.calls[0][0]).toMatchObject({
      where: {
        status: 'DRAFT',
        category: { slug: 'jeans' },
        name: { contains: 'je', mode: 'insensitive' },
      },
      orderBy: [{ price: 'asc' }, { id: 'asc' }],
      skip: 5,
      take: 5,
    });
  });

  it.each(['status=HIDDEN', 'sort=random', 'limit=51', 'page=0', 'color=red'])(
    'rejects the query %s',
    async (query) => {
      await http().get(`/api/v1/admin/products?${query}`).expect(400);
    },
  );

  it('creates a product', async () => {
    product.create.mockResolvedValue(record);

    await http().post('/api/v1/products').send(valid).expect(201);
    expect(product.create.mock.calls[0][0].data).toEqual(valid);
  });

  it.each([
    ['a decimal price', { ...valid, price: 10.5 }],
    ['a negative price', { ...valid, price: -1 }],
    ['a price as text', { ...valid, price: '100' }],
    ['an empty name', { ...valid, name: ' ' }],
    ['a status', { ...valid, status: 'PUBLISHED' }],
    ['a missing category', { name: 'Jean', price: 1 }],
  ])('rejects %s', async (_case, body) => {
    await http().post('/api/v1/products').send(body).expect(400);
    expect(product.create).not.toHaveBeenCalled();
  });

  it('rejects a category that does not exist', async () => {
    category.findUnique.mockResolvedValue(null);

    await http().post('/api/v1/products').send(valid).expect(400);
    expect(product.create).not.toHaveBeenCalled();
  });

  it('edits only the fields sent', async () => {
    product.update.mockResolvedValue(record);

    await http()
      .patch(`/api/v1/products/${ID}`)
      .send({ price: 3000000 })
      .expect(200);
    expect(product.update.mock.calls[0][0].data).toEqual({ price: 3000000 });
  });

  it('replaces the sizes, keeping the order sent', async () => {
    product.update.mockResolvedValue(record);

    await http()
      .patch(`/api/v1/products/${ID}/variants`)
      .send({
        variants: [
          { size: ' S ', stock: 0 },
          { size: 'M', stock: 4 },
        ],
      })
      .expect(200);

    expect(product.update.mock.calls[0][0].data.variants).toEqual({
      deleteMany: {},
      createMany: {
        data: [
          { size: 'S', stock: 0, position: 0 },
          { size: 'M', stock: 4, position: 1 },
        ],
      },
    });
  });

  it.each([
    [
      'a repeated size',
      [
        { size: 'M', stock: 1 },
        { size: ' m', stock: 2 },
      ],
    ],
    ['negative stock', [{ size: 'M', stock: -1 }]],
    ['decimal stock', [{ size: 'M', stock: 1.5 }]],
    ['an empty size', [{ size: ' ', stock: 1 }]],
    ['a missing stock', [{ size: 'M' }]],
    ['a null entry', [null]],
    ['a plain text entry', ['M']],
    ['no list', undefined],
  ])('rejects sizes with %s', async (_case, variants) => {
    await http()
      .patch(`/api/v1/products/${ID}/variants`)
      .send({ variants })
      .expect(400);
    expect(product.update).not.toHaveBeenCalled();
  });

  const complete = {
    price: 100,
    category: { active: true },
    _count: { variants: 1 },
  };
  const setStatus = (status: string) =>
    http().patch(`/api/v1/products/${ID}/status`).send({ status });

  it('publishes a complete product', async () => {
    product.findUnique.mockResolvedValue(complete);
    product.update.mockResolvedValue(record);

    await setStatus('PUBLISHED').expect(200);
    expect(product.update.mock.calls[0][0].data).toEqual({
      status: 'PUBLISHED',
    });
  });

  it.each([
    ['a price of 0', { ...complete, price: 0 }],
    ['an inactive category', { ...complete, category: { active: false } }],
    ['no sizes', { ...complete, _count: { variants: 0 } }],
  ])('does not publish with %s', async (_case, found) => {
    product.findUnique.mockResolvedValue(found);

    await setStatus('PUBLISHED').expect(409);
    expect(product.update).not.toHaveBeenCalled();
  });

  it.each(['DRAFT', 'ARCHIVED'])(
    'moves to %s without requirements',
    async (status) => {
      product.update.mockResolvedValue(record);

      await setStatus(status).expect(200);
      expect(product.findUnique).not.toHaveBeenCalled();
    },
  );

  it('rejects an unknown status', async () => {
    await setStatus('HIDDEN').expect(400);
  });

  it('does not leave a published product incomplete', async () => {
    const OTHER = '11111111-2222-4333-8444-555555555555';
    product.findUnique.mockResolvedValue({
      status: 'PUBLISHED',
      categoryId: CATEGORY_ID,
    });
    category.findUnique.mockResolvedValue({ id: OTHER, active: false });

    await http().patch(`/api/v1/products/${ID}`).send({ price: 0 }).expect(409);
    await http()
      .patch(`/api/v1/products/${ID}`)
      .send({ categoryId: OTHER })
      .expect(409);
    await http()
      .patch(`/api/v1/products/${ID}/variants`)
      .send({ variants: [] })
      .expect(409);
    expect(product.update).not.toHaveBeenCalled();
  });

  it('still allows other edits on a published product', async () => {
    product.findUnique.mockResolvedValue({
      status: 'PUBLISHED',
      categoryId: CATEGORY_ID,
    });
    category.findUnique.mockResolvedValue({ id: CATEGORY_ID, active: false });
    product.update.mockResolvedValue(record);

    await http()
      .patch(`/api/v1/products/${ID}`)
      .send({ price: 200, categoryId: CATEGORY_ID })
      .expect(200);
  });

  it('answers 404 for a missing product', async () => {
    product.findUnique.mockResolvedValue(null);

    await http().get(`/api/v1/admin/products/${ID}`).expect(404);
    await http().delete(`/api/v1/products/${ID}`).expect(404);
  });

  it.each(['PUBLISHED', 'ARCHIVED'])(
    'does not delete a %s product',
    async (status) => {
      product.findUnique.mockResolvedValue({ status });

      await http().delete(`/api/v1/products/${ID}`).expect(409);
      expect(product.delete).not.toHaveBeenCalled();
    },
  );

  it('deletes a draft', async () => {
    product.findUnique.mockResolvedValue({ status: 'DRAFT' });

    await http().delete(`/api/v1/products/${ID}`).expect(204);
    expect(product.delete).toHaveBeenCalledWith({ where: { id: ID } });
    expect(storage.removeFolder).toHaveBeenCalledWith(`products/${ID}`);
  });

  it('keeps the draft when its files cannot be removed', async () => {
    product.findUnique.mockResolvedValue({ status: 'DRAFT' });
    storage.removeFolder.mockRejectedValue(new ServiceUnavailableException());

    await http().delete(`/api/v1/products/${ID}`).expect(503);
    expect(product.delete).not.toHaveBeenCalled();
  });
});
