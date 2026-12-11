import { INestApplication } from '@nestjs/common';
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
const URL = '/api/v1/storage/upload-url';

describe('Storage (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;
  const product = { findUnique: vi.fn() };
  const storage = { createUploadUrl: vi.fn() };

  const upload = (body: object) =>
    request(app.getHttpServer())
      .post(URL)
      .set('Authorization', `Bearer ${token}`)
      .send(body);

  beforeAll(async () => {
    const auth = await createTestAuth();
    token = await auth.sign();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ product })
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
    product.findUnique.mockResolvedValue({ id: ID });
    storage.createUploadUrl.mockResolvedValue('https://signed.example/upload');
  });

  it('answers 401 without a token', async () => {
    await request(app.getHttpServer()).post(URL).send({}).expect(401);
    expect(storage.createUploadUrl).not.toHaveBeenCalled();
  });

  it('chooses a new path inside the product folder', async () => {
    const body = { productId: ID, contentType: 'image/jpeg' };
    const first = await upload(body).expect(201);
    const second = await upload(body).expect(201);

    expect(first.body.path).toMatch(
      new RegExp(`^products/${ID}/[0-9a-f-]{36}\\.jpg$`),
    );
    expect(first.body.path).not.toBe(second.body.path);
    expect(first.body.uploadUrl).toBe('https://signed.example/upload');
    expect(storage.createUploadUrl).toHaveBeenNthCalledWith(1, first.body.path);
  });

  it('rejects other formats, bad ids and paths sent by the client', async () => {
    await upload({ productId: ID, contentType: 'image/gif' }).expect(400);
    await upload({ productId: 'x', contentType: 'image/png' }).expect(400);
    await upload({
      productId: ID,
      contentType: 'image/png',
      path: 'products/other.png',
    }).expect(400);
    expect(storage.createUploadUrl).not.toHaveBeenCalled();
  });

  it('gives the home banner its own folder', async () => {
    const { body } = await upload({
      purpose: 'home-banner',
      contentType: 'image/png',
    }).expect(201);

    expect(body.path).toMatch(/^home\/[0-9a-f-]{36}\.png$/);
    expect(product.findUnique).not.toHaveBeenCalled();
  });

  it('asks for the product of a product image', async () => {
    await upload({ contentType: 'image/png' }).expect(400);
  });

  it('answers 404 for a product that does not exist', async () => {
    product.findUnique.mockResolvedValue(null);

    await upload({ productId: ID, contentType: 'image/webp' }).expect(404);
    expect(storage.createUploadUrl).not.toHaveBeenCalled();
  });
});
