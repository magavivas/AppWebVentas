# Malva Store API

NestJS + Prisma + PostgreSQL (Supabase). See `../docs/Data_Model.md`.

## Setup

```
npm install
cp .env.example .env     # then fill in the values
npm run db:deploy        # apply migrations
npm run start:dev
```

- Health: http://localhost:3000/api/v1/health
- API docs (Swagger): http://localhost:3000/api/docs

## Admin routes

They need a Supabase Auth token of the administrator, sent as
`Authorization: Bearer <token>`. The token is checked against `SUPABASE_URL` and
`ADMIN_USER_ID`: without them the admin routes stay closed.

Without a token the API answers 401, and 403 to any other user.

To use them from Swagger:

1. Run `npm run login` and type the administrator email and password.
2. Copy the token it prints.
3. In http://localhost:3000/api/docs, press **Authorize** and paste it.

The token expires after about an hour. Do not share it.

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
