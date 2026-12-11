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

const URL = '/api/v1/home-banner';
const OLD = 'home/11111111-1111-4111-8111-111111111111.jpg';
const NEW = 'home/22222222-2222-4222-8222-222222222222.png';
const saved = {
  id: 1,
  title: 'Verano',
  linkText: 'Ver',
  linkTarget: 'jeans',
  imagePath: OLD,
  mobileImagePath: null,
};

describe('Home banner (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;
  const prisma = {
    homeBanner: { findUnique: vi.fn(), upsert: vi.fn() },
    category: { findFirst: vi.fn() },
  };
  const storage = { exists: vi.fn(), remove: vi.fn(), publicUrl: vi.fn() };

  const patch = (body: object) =>
    request(app.getHttpServer())
      .patch(URL)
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
    prisma.homeBanner.findUnique.mockResolvedValue(saved);
    prisma.homeBanner.upsert.mockResolvedValue(saved);
    prisma.category.findFirst.mockResolvedValue({ id: 'c' });
    storage.exists.mockResolvedValue(true);
    storage.publicUrl.mockImplementation(
      (path: string) => `https://cdn/${path}`,
    );
  });

  it('is public, with a default before the first edit', async () => {
    prisma.homeBanner.findUnique.mockResolvedValue(null);

    await request(app.getHttpServer()).get(URL).expect(200, {
      title: 'Nueva temporada',
      linkText: 'Ver colección',
      linkTarget: 'all',
      imageUrl: null,
      mobileImageUrl: null,
    });
  });

  it('links to the whole store when the category is gone', async () => {
    prisma.category.findFirst.mockResolvedValue(null);

    const { body } = await request(app.getHttpServer()).get(URL).expect(200);
    expect(body).toMatchObject({
      linkTarget: 'all',
      imageUrl: `https://cdn/${OLD}`,
    });
  });

  it('can only be changed by the administrator', async () => {
    await request(app.getHttpServer())
      .patch(URL)
      .send({ title: 'x' })
      .expect(401);
    expect(prisma.homeBanner.upsert).not.toHaveBeenCalled();
  });

  it('removes the old picture after saving the new one', async () => {
    prisma.homeBanner.upsert.mockResolvedValue({ ...saved, imagePath: NEW });

    const { body } = await patch({ imagePath: NEW }).expect(200);
    expect(body.imageUrl).toBe(`https://cdn/${NEW}`);
    expect(storage.remove).toHaveBeenCalledWith([OLD]);
  });

  it('saves the picture framed for phones apart from the other', async () => {
    prisma.homeBanner.upsert.mockResolvedValue({
      ...saved,
      mobileImagePath: NEW,
    });

    const { body } = await patch({ mobileImagePath: NEW }).expect(200);
    expect(body.imageUrl).toBe(`https://cdn/${OLD}`);
    expect(body.mobileImageUrl).toBe(`https://cdn/${NEW}`);
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it('removes the picture when sent null', async () => {
    prisma.homeBanner.upsert.mockResolvedValue({ ...saved, imagePath: null });

    const { body } = await patch({ imagePath: null }).expect(200);
    expect(body.imageUrl).toBeNull();
    expect(storage.remove).toHaveBeenCalledWith([OLD]);
  });

  it('keeps the picture when only the texts change', async () => {
    await patch({ title: ' Invierno ' }).expect(200);

    expect(prisma.homeBanner.upsert.mock.calls[0][0].update.title).toBe(
      'Invierno',
    );
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it('removes the new upload when saving fails', async () => {
    prisma.homeBanner.upsert.mockRejectedValue(new Error('down'));

    await patch({ imagePath: NEW }).expect(500);
    expect(storage.remove).toHaveBeenCalledWith([NEW]);
    expect(storage.remove).not.toHaveBeenCalledWith([OLD]);
  });

  it('rejects wrong data without touching any file', async () => {
    await patch({ title: '' }).expect(400);
    await patch({ linkText: 'a'.repeat(41) }).expect(400);
    await patch({ title: null }).expect(400);
    await patch({ imagePath: 'products/x/y.jpg' }).expect(400);
    storage.exists.mockResolvedValue(false);
    await patch({ imagePath: NEW }).expect(400);
    prisma.category.findFirst.mockResolvedValue(null);
    await patch({ linkTarget: 'nothing' }).expect(400);

    expect(prisma.homeBanner.upsert).not.toHaveBeenCalled();
    expect(storage.remove).not.toHaveBeenCalled();
  });
});
