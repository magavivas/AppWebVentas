import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { PrismaService } from '../src/database/prisma.service.js';

describe('Health (e2e)', () => {
  let app: INestApplication<App>;
  const prisma = { $queryRaw: vi.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports the database as up', async () => {
    prisma.$queryRaw.mockResolvedValueOnce([]);

    await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200, { status: 'ok', database: 'up' });
  });

  it('reports the database as down when the query fails', async () => {
    prisma.$queryRaw.mockRejectedValueOnce(new Error('no connection'));

    await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200, { status: 'ok', database: 'down' });
  });
});
