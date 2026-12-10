import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Used by the Prisma CLI (migrations). The running app uses DATABASE_URL instead.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DIRECT_URL ?? '' },
});
