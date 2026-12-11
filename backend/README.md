# Malva Store API

NestJS + Prisma + PostgreSQL (Supabase). See `../docs/Data_Model.md`.

## Setup

In the Supabase project, once:

1. Use asymmetric JWT signing keys.
2. Turn off public sign-ups.
3. Create the administrator user by hand and copy its id.
4. Create the `product-images` storage bucket: public read, 5 MB limit, only
   `image/jpeg`, `image/png` and `image/webp`.

Then:

```
npm install
cp .env.example .env     # then fill in the values
npm run db:deploy        # apply migrations
npm run start:dev
```

The port is 3000 unless `PORT` in `.env` says otherwise.

- Health: http://localhost:3000/api/v1/health
- API docs (Swagger): http://localhost:3000/api/docs (not published in production)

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

## Images and home banner

1. `POST /storage/upload-url` returns a `path` and a one-time `uploadUrl`.
2. Send the file with `PUT` to `uploadUrl`, with its `Content-Type`.
3. Product photo: `POST /products/:id/images` with the `path`.
   Home banner: `PATCH /home-banner` with it as `imagePath`.

The first photo of a product is the primary one. Deleting a draft removes its
photos.

## Check the full flow

With the API running, `npm run walkthrough` asks for the administrator login and
a photo, publishes a test product and removes it afterwards.

## Scripts

| Script | Purpose |
|---|---|
| `npm run start:dev` | Run with reload |
| `npm run login` | Print an administrator token for Swagger |
| `npm run walkthrough` | Check the admin flow against the running API |
| `npm run build` | Generate the Prisma client and compile |
| `npm run lint` | Lint |
| `npm test`, `npm run test:e2e` | Tests |
| `npm run db:deploy` | Apply pending migrations |
| `npm run db:migrate` | Create a new migration (development) |

## Production

| Setting | Value |
|---|---|
| Root directory | `backend` |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm run start:prod` |
| Health check | `/api/v1/health` |

Variables: those of `.env.example` except `PORT`, which the host sets, and
`DIRECT_URL`, only used by migrations; plus `NODE_ENV=production`, which hides
the API docs. With it, `npm ci` skips the build tools unless `--include=dev` is
given. Migrations are applied from a computer with `npm run db:deploy`. The full
sequence is in [Publishing the store](../docs/Deployment.md).
