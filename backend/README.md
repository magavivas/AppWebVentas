# Malva Store API

NestJS + Prisma + PostgreSQL (Supabase). See `../docs/Data_Model.md`.

## Setup

```
npm install
cp .env.example .env     # then fill in the database URLs
npm run db:deploy        # apply migrations
npm run start:dev
```

- Health: http://localhost:3000/api/v1/health
- API docs (Swagger): http://localhost:3000/api/docs

## Admin routes

There is no login yet. To use the admin endpoints on your computer, set
`ALLOW_UNPROTECTED_ADMIN=true` in `.env`. Never set it on a server.

## Try the catalog

In Swagger, in this order: create a category, create a product with its
`categoryId`, set its sizes, publish it, and see it in `GET /api/v1/products`.

## Scripts

| Script | Purpose |
|---|---|
| `npm run start:dev` | Run with reload |
| `npm run build` | Generate the Prisma client and compile |
| `npm run lint` | Lint |
| `npm test`, `npm run test:e2e` | Tests |
| `npm run db:deploy` | Apply pending migrations |
| `npm run db:migrate` | Create a new migration (development) |
