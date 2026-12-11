import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { PrismaService } from '../src/database/prisma.service.js';

const ID = '3f0c8f52-0d3a-4a53-9a0e-0d5f5b7f1a11';
const PUBLIC_WHERE = { status: 'PUBLISHED', category: { active: true } };
const record = {
  id: ID,
  name: 'Jean',
  description: '',
  color: 'Celeste',
  price: 2500000,
  categoryId: 'c',
  status: 'PUBLISHED',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  category: { id: 'c', name: 'Jeans', slug: 'jeans' },
  images: [],
  variants: [{ id: 'v', productId: ID, size: '38', stock: 0, position: 0 }],
};

describe('Public catalog (e2e)', () => {
  let app: INestApplication<App>;
  const product = { findMany: vi.fn(), findFirst: vi.fn(), count: vi.fn() };

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    // No admin variable set: these routes must work for any visitor
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ product })
      .overrideProvider(ConfigService)
      .useValue({ get: () => undefined })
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
    product.findMany.mockResolvedValue([record]);
    product.count.mockResolvedValue(1);
  });

  it('lists published products without internal fields', async () => {
    const response = await http().get('/api/v1/products').expect(200);

    expect(response.body).toMatchObject({ page: 1, limit: 12, total: 1 });
    expect(Object.keys(response.body.items[0])).toEqual([
      'id',
      'name',
      'description',
      'price',
      'color',
      'category',
      'images',
      'variants',
    ]);
    expect(response.body.items[0].variants).toEqual([
      { id: 'v', size: '38', stock: 0, position: 0 },
    ]);
    expect(product.findMany.mock.calls[0][0]).toMatchObject({
      where: { AND: [PUBLIC_WHERE, {}] },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    });
  });

  it('filtering never replaces the public conditions', async () => {
    await http()
      .get('/api/v1/products?category=jeans&search=je&sort=price_desc')
      .expect(200);

    expect(product.findMany.mock.calls[0][0].where).toEqual({
      AND: [
        PUBLIC_WHERE,
        {
          category: { slug: 'jeans' },
          name: { contains: 'je', mode: 'insensitive' },
        },
      ],
    });
    expect(product.count.mock.calls[0][0].where).toEqual(
      product.findMany.mock.calls[0][0].where,
    );
  });

  it('does not accept a status filter from visitors', async () => {
    await http().get('/api/v1/products?status=DRAFT').expect(400);
    expect(product.findMany).not.toHaveBeenCalled();
  });

  it('shows the detail of a published product', async () => {
    product.findFirst.mockResolvedValue(record);

    const response = await http().get(`/api/v1/products/${ID}`).expect(200);

    expect(response.body).not.toHaveProperty('status');
    expect(product.findFirst.mock.calls[0][0].where).toEqual({
      id: ID,
      ...PUBLIC_WHERE,
    });
  });

  it('answers 404 for hidden products and 400 for a bad id', async () => {
    product.findFirst.mockResolvedValue(null);

    await http().get(`/api/v1/products/${ID}`).expect(404);
    await http().get('/api/v1/products/1').expect(400);
  });
});
