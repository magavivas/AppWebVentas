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
const FIRST = '11111111-1111-4111-8111-111111111111';
const SECOND = '22222222-2222-4222-8222-222222222222';
const PATH = `products/${ID}/${FIRST}.jpg`;
const URL = `/api/v1/products/${ID}/images`;

const record = {
  id: ID,
  name: 'Jean',
  description: '',
  color: '',
  price: 100,
  status: 'DRAFT',
  category: { id: ID, name: 'Jeans', slug: 'jeans' },
  images: [
    {
      id: FIRST,
      storagePath: PATH,
      altText: '',
      position: 0,
      isPrimary: true,
    },
  ],
  variants: [],
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('Product images (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;
  const productImage = {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
  };
  const prisma = {
    product: { findUnique: vi.fn(), update: vi.fn() },
    productImage,
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
  };
  const storage = { exists: vi.fn(), remove: vi.fn(), publicUrl: vi.fn() };

  const send = (method: 'post' | 'patch', body: object) =>
    request(app.getHttpServer())
      [method](URL)
      .set('Authorization', `Bearer ${token}`)
      .send(body);

  beforeAll(async () => {
    const auth = await createTestAuth();
    token = await auth.sign();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .overrideProvider(ConfigService)
      .useValue({
        get: (key: string) => (AUTH_ENV as Record<string, string>)[key],
      })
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
    prisma.$transaction.mockImplementation(
      (work: (tx: typeof prisma) => unknown) => work(prisma),
    );
    prisma.$queryRaw.mockResolvedValue([{ id: ID }]);
    prisma.product.findUnique.mockResolvedValue(record);
    productImage.findUnique.mockResolvedValue(null);
    productImage.findFirst.mockResolvedValue(null);
    productImage.findMany.mockResolvedValue([
      { id: FIRST, isPrimary: true },
      { id: SECOND, isPrimary: false },
    ]);
    storage.exists.mockResolvedValue(true);
    storage.publicUrl.mockImplementation(
      (path: string) => `https://cdn/${path}`,
    );
  });

  it('answers 401 without a token', async () => {
    await request(app.getHttpServer()).post(URL).send({}).expect(401);
    await request(app.getHttpServer()).patch(URL).send({}).expect(401);
  });

  it('makes the first image primary and answers with public URLs', async () => {
    const { body } = await send('post', { path: PATH }).expect(201);

    expect(productImage.create.mock.calls[0][0].data).toMatchObject({
      storagePath: PATH,
      position: 0,
      isPrimary: true,
    });
    expect(body.images[0].url).toBe(`https://cdn/${PATH}`);
  });

  it('adds later images at the end, not as primary', async () => {
    productImage.findFirst.mockResolvedValue({ position: 4 });

    await send('post', { path: PATH, altText: ' Front ' }).expect(201);
    expect(productImage.create.mock.calls[0][0].data).toMatchObject({
      altText: 'Front',
      position: 5,
      isPrimary: false,
    });
  });

  it.each([
    `products/${SECOND}/${FIRST}.jpg`,
    `products/${ID}/../${SECOND}/${FIRST}.jpg`,
    `products/${ID}/photo.jpg`,
    `products/${ID}/${FIRST}.gif`,
  ])('rejects the path %s', async (path) => {
    await send('post', { path }).expect(400);
    expect(productImage.create).not.toHaveBeenCalled();
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it('rejects a file that was not uploaded', async () => {
    storage.exists.mockResolvedValue(false);

    await send('post', { path: PATH }).expect(400);
    expect(productImage.create).not.toHaveBeenCalled();
  });

  it('keeps the file of an image already registered', async () => {
    productImage.findUnique.mockResolvedValue({ id: FIRST });

    await send('post', { path: PATH }).expect(409);
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it('removes the file when the registration fails', async () => {
    prisma.$queryRaw.mockResolvedValue([]);

    await send('post', { path: PATH }).expect(404);
    expect(storage.remove).toHaveBeenCalledWith([PATH]);
  });

  const remove = () =>
    request(app.getHttpServer())
      .delete(`/api/v1/storage/images/${FIRST}`)
      .set('Authorization', `Bearer ${token}`);

  it('deletes the file and promotes the next image', async () => {
    productImage.findUnique.mockResolvedValue({
      productId: ID,
      storagePath: PATH,
    });
    productImage.delete.mockResolvedValue({ isPrimary: true });
    productImage.findFirst.mockResolvedValue({ id: SECOND });

    await remove().expect(204);
    expect(storage.remove).toHaveBeenCalledWith([PATH]);
    expect(productImage.update).toHaveBeenCalledWith({
      where: { id: SECOND },
      data: { isPrimary: true },
    });
  });

  it('keeps the primary image when deleting another one', async () => {
    productImage.findUnique.mockResolvedValue({
      productId: ID,
      storagePath: PATH,
    });
    productImage.delete.mockResolvedValue({ isPrimary: false });

    await remove().expect(204);
    expect(productImage.update).not.toHaveBeenCalled();
  });

  it('keeps the image when its file cannot be removed', async () => {
    productImage.findUnique.mockResolvedValue({
      productId: ID,
      storagePath: PATH,
    });
    storage.remove.mockRejectedValue(new ServiceUnavailableException());

    await remove().expect(503);
    expect(productImage.delete).not.toHaveBeenCalled();
  });

  it('answers 404 to an unknown image and 401 without a token', async () => {
    await remove().expect(404);
    await request(app.getHttpServer())
      .delete(`/api/v1/storage/images/${FIRST}`)
      .expect(401);
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it('reorders and changes the primary image', async () => {
    await send('patch', {
      images: [{ id: SECOND, isPrimary: true }, { id: FIRST }],
    }).expect(200);

    expect(productImage.updateMany).toHaveBeenCalledWith({
      where: { productId: ID },
      data: { isPrimary: false },
    });
    expect(productImage.update.mock.calls.map(([call]) => call)).toEqual([
      { where: { id: SECOND }, data: { position: 0, isPrimary: true } },
      { where: { id: FIRST }, data: { position: 1, isPrimary: false } },
    ]);
  });

  it('keeps the primary image when none is marked', async () => {
    await send('patch', {
      images: [{ id: SECOND, altText: 'Back' }, { id: FIRST }],
    }).expect(200);

    expect(productImage.update.mock.calls[1][0].data.isPrimary).toBe(true);
  });

  it.each([
    ['one is missing', [{ id: FIRST }]],
    ['one is from another product', [{ id: FIRST }, { id: ID }]],
    ['one is repeated', [{ id: FIRST }, { id: FIRST }]],
    [
      'two are primary',
      [
        { id: FIRST, isPrimary: true },
        { id: SECOND, isPrimary: true },
      ],
    ],
  ])('rejects a list where %s', async (_, images) => {
    await send('patch', { images }).expect(400);
    expect(productImage.update).not.toHaveBeenCalled();
  });
});
