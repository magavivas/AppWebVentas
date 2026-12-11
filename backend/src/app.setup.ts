import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PrismaExceptionFilter } from './common/prisma-exception.filter.js';

// Shared by main.ts and the e2e tests so both run the same configuration.
export function setupApp(app: INestApplication) {
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');

  app.enableCors({
    origin: config.get<string>('FRONTEND_URL') ?? 'http://localhost:5173',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(
    new PrismaExceptionFilter(app.get(HttpAdapterHost).httpAdapter),
  );

  app.enableShutdownHooks();

  // The interactive docs are a development tool: not published in production
  if (config.get<string>('NODE_ENV') !== 'production') {
    setupDocs(app);
  }
}

function setupDocs(app: INestApplication) {
  const document = new DocumentBuilder()
    .setTitle('Malva Store API')
    .setDescription(
      [
        'Prices are integers in cents: 2500000 = $ 25.000.',
        'Admin endpoints need the token of the administrator: use the Authorize button.',
        'Images: ask for an upload URL, PUT the file there, then register its path on the product.',
      ].join('\n\n'),
    )
    .setVersion('1')
    .addBearerAuth()
    .build();

  SwaggerModule.setup('api/docs', app, () =>
    SwaggerModule.createDocument(app, document),
  );
}
