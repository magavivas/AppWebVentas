import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { PrismaService } from '../src/database/prisma.service.js';

const ID = '3f0c8f52-0d3a-4a53-9a0e-0d5f5b7f1a11';
const CATEGORY_ID = '9b2d7c1e-5f4a-4b8e-8c3d-1a2b3c4d5e6f';
const record = {
  id: ID,
  name: 'Jean',
  description: '',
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

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ product, category })
      .overrideProvider(ConfigService)
      .useValue({ get: (key: string) => env[key] })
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
    env.ALLOW_UNPROTECTED_ADMIN = 'true';
    category.findUnique.mockResolvedValue({ id: CATEGORY_ID });
  });

  it('blocks every route when admin access is not allowed', async () => {
    delete env.ALLOW_UNPROTECTED_ADMIN;

    await http().get('/api/v1/admin/products').expect(403);
    await http().get(`/api/v1/admin/products/${ID}`).expect(403);
    await http().post('/api/v1/products').send(valid).expect(403);
    await http().patch(`/api/v1/products/${ID}`).send({}).expect(403);
    await http().delete(`/api/v1/products/${ID}`).expect(403);
    await http()
      .patch(`/api/v1/products/${ID}/variants`)
      .send({ variants: [] })
      .expect(403);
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
  });
});
