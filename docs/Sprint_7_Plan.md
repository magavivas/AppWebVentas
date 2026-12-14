# Sprint 7 plan: import products from Instagram

Status: **approved plan**. Blocks 1 and 2 are done; block 0 is in progress.
Last update: 2026-12-14.

Goal: n8n imports Instagram posts as incomplete drafts, and the owner completes
and publishes them from the admin panel. The panel also records real stock per
size.

```text
Instagram → n8n → NestJS API → Supabase Storage / PostgreSQL → admin panel
```

**Out of scope:** videos and reels, automatic publishing, stock reservation or
decrease, updating a product when its post changes, and importing again a draft
that was deleted.

## Progress

| Block | Content | State |
|---|---|---|
| 0 | Development Supabase project and documentation | Documented; the owner has to create the project |
| 1 | Real stock per size | Done |
| 2 | Panel works with incomplete drafts, including partial saving | Done |
| 3 | Data model and business rules | Not started |
| 4 | Import API and authentication | Not started |
| 5 | Pending imports in the panel | Not started |
| 6 | n8n workflow and publication | Not started |

## 1. Decisions

### Approved

| # | Decision |
|---|---|
| 1 | A separate `ProductImport` entity |
| 2 | `name`, `price` and `categoryId` can be null in incomplete drafts |
| 3 | Imported products are always created as `DRAFT` |
| 4 | Caption, permalink and publication date are kept apart from commercial data |
| 5 | Unique by `source` + `externalId` |
| 6 | Deleting an imported product keeps the import record; it is not created again |
| 7 | Endpoints specific to Instagram |
| 8 | Server to server authentication with `X-Integration-Key` |
| 9 | No videos or reels in the first version |
| 10 | Carousels of up to 10 pictures |
| 11 | Real stock per size |
| 12 | Imported drafts can be completed step by step; manual products keep today's validations |
| 13 | Each imported picture is its own record (`ProductImportMedia`) |
| 14 | A new size starts at `1` on a manual product and empty on an imported one. An empty quantity cannot be saved or turned into `0` |
| 15 | The cart does not limit the quantity to the stock |
| 16 | With more than 10 pictures, n8n sends the first 10 |
| 17 | A completed field of an imported draft can be changed, not emptied |

### Instagram access

The account is professional and n8n already reads `malva.clothesss` and its posts
through the official API. To verify in block 6: getting each picture of a
carousel, and the format of the ids.

## 2. Data model

### Why one record per picture

A list of ids only says what was registered. A record per picture also says what
is pending or failed, keeps the order of the carousel, keeps the same storage path
across retries and remembers that the owner removed a picture.

### Prisma schema

Changes to `backend/prisma/schema.prisma`. Validated with `prisma validate` on a
temporary copy; the real file is unchanged.

```prisma
enum ImportSource {
  INSTAGRAM
}

enum ImportMediaStatus {
  PENDING
  REGISTERED
  FAILED
}

model Product {
  // Unchanged fields omitted
  name       String?        @db.VarChar(120)
  price      Int?
  categoryId String?        @db.Uuid
  // onDelete must stay explicit: an optional relation defaults to SetNull
  category   Category?      @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  import     ProductImport?
}

model ProductImage {
  // Unchanged fields omitted
  importMedia ProductImportMedia?
}

model ProductImport {
  id          String               @id @default(uuid()) @db.Uuid
  source      ImportSource
  externalId  String               @db.VarChar(64)
  // Null when the administrator deleted the draft: never imported again
  productId   String?              @unique @db.Uuid
  product     Product?             @relation(fields: [productId], references: [id], onDelete: SetNull)
  permalink   String               @db.VarChar(300)
  caption     String?              @db.VarChar(2200)
  publishedAt DateTime
  createdAt   DateTime             @default(now())
  updatedAt   DateTime             @updatedAt
  media       ProductImportMedia[]

  @@unique([source, externalId])
  @@map("product_imports")
}

model ProductImportMedia {
  id              String            @id @default(uuid()) @db.Uuid
  importId        String            @db.Uuid
  import          ProductImport     @relation(fields: [importId], references: [id], onDelete: Cascade)
  externalMediaId String            @db.VarChar(64)
  // Order in the carousel, 0 to 9
  position        Int
  status          ImportMediaStatus @default(PENDING)
  // Issued with the first upload URL and reused by retries
  storagePath     String?           @unique
  // Null on a REGISTERED row: the administrator removed the picture
  productImageId  String?           @unique @db.Uuid
  productImage    ProductImage?     @relation(fields: [productImageId], references: [id], onDelete: SetNull)
  attempts        Int               @default(0)
  failureCode     String?           @db.VarChar(40)
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt

  @@unique([importId, externalMediaId])
  @@unique([importId, position])
  @@map("product_import_media")
}
```

### Relations

```text
Category      1 ── N Product            optional on the product side, delete restricted
Product       1 ── N ProductImage       cascade
Product       1 ── N ProductVariant     cascade
Product       1 ── 0..1 ProductImport   deleting the product sets productId to null
ProductImport 1 ── 1..10 ProductImportMedia
ProductImage  1 ── 0..1 ProductImportMedia   deleting the picture sets it to null
```

A manual product has no `ProductImport`. That is how the origin is known.

### Constraints

| Rule | Enforced by |
|---|---|
| A post is imported once | Unique (`source`, `externalId`) |
| A product comes from at most one post | Unique `productId` |
| A picture appears once in a post | Unique (`importId`, `externalMediaId`) |
| At most 10 pictures per post | Unique (`importId`, `position`) and a check 0 to 9 |
| A published product is complete | Check on `products` |
| Only a registered picture points to an image | Check on `product_import_media` |
| The new tables are closed to the Supabase public API | Row Level Security without policies |

### SQL written by hand

Prisma cannot express these; they go at the end of the migration.

```sql
ALTER TABLE "products" ADD CONSTRAINT "products_published_complete" CHECK (
  "status" <> 'PUBLISHED' OR (
    "name" IS NOT NULL AND "price" IS NOT NULL AND "price" > 0
    AND "categoryId" IS NOT NULL
  )
);
ALTER TABLE "product_import_media"
  ADD CONSTRAINT "product_import_media_position_range"
    CHECK ("position" BETWEEN 0 AND 9),
  ADD CONSTRAINT "product_import_media_image_only_when_registered"
    CHECK ("productImageId" IS NULL OR "status" = 'REGISTERED');
ALTER TABLE "product_imports" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_import_media" ENABLE ROW LEVEL SECURITY;
```

The rest of the migration, previewed offline with `prisma migrate diff`, drops
`NOT NULL` from the three columns and creates the two enums, two tables, their
indexes and foreign keys. It does not touch the category foreign key.

### Code that follows the model

- `publishProblems` also checks the name ("The product needs a name") and accepts
  null price and category.
- `product.mapper.ts`: `category` can be null; admin responses add `import`.
- The public mapper lists its fields one by one, so the caption never reaches the
  store.
- `CreateProductDto` does not change: manual products still require name, price
  and category.

## 3. API

Base: `/api/v1/integrations/instagram`. Every request carries:

```http
X-Integration-Key: <key>
Content-Type: application/json
```

| Method | Route | Purpose |
|---|---|---|
| POST | `/imports` | Create the draft, or get the existing one |
| POST | `/imports/{externalId}/media/{mediaId}/upload-url` | Get where to upload a picture |
| POST | `/imports/{externalId}/media/{mediaId}/register` | Attach the uploaded file to the product |
| POST | `/imports/{externalId}/media/{mediaId}/failure` | Record that a picture could not be sent |

`externalId` and `mediaId` accept digits only, up to 64 (subject to question F).
n8n never sends a product id or a storage path.

`nextStep` tells n8n what to do with a picture: `UPLOAD`, `REGISTER` or `NONE`.

### 3.1 Create or get an import

`POST /imports`

```json
{
  "externalId": "17912345678901234",
  "permalink": "https://www.instagram.com/p/ABC123/",
  "publishedAt": "2026-12-01T15:30:00Z",
  "caption": "Jean nuevo ✨ Consultá talles",
  "media": [
    { "mediaId": "17900000000000001" },
    { "mediaId": "17900000000000002" }
  ]
}
```

| Field | Rules |
|---|---|
| `externalId` | Required |
| `permalink` | Required, `https` on `instagram.com` |
| `publishedAt` | Required, ISO 8601 |
| `caption` | Optional, up to 2200 |
| `media` | Required, 1 to 10, not repeated, in carousel order |

Any other field, such as `status`, `price` or `categoryId`, is rejected.

`201 Created` for a new post:

```json
{
  "created": true,
  "externalId": "17912345678901234",
  "productId": "6f1c2a90-4b7e-4d1a-9c3f-2e8b5a7d0c11",
  "productStatus": "DRAFT",
  "dismissed": false,
  "media": [
    { "mediaId": "17900000000000001", "position": 0, "status": "PENDING", "removed": false, "failureCode": null, "nextStep": "UPLOAD" },
    { "mediaId": "17900000000000002", "position": 1, "status": "PENDING", "removed": false, "failureCode": null, "nextStep": "UPLOAD" }
  ]
}
```

`200 OK` for a known post: the same shape with `"created": false` and the current
states. If the draft was deleted:

```json
{
  "created": false,
  "externalId": "17912345678901234",
  "productId": null,
  "productStatus": null,
  "dismissed": true,
  "media": [
    { "mediaId": "17900000000000001", "position": 0, "status": "REGISTERED", "removed": true, "failureCode": null, "nextStep": "NONE" },
    { "mediaId": "17900000000000002", "position": 1, "status": "PENDING", "removed": false, "failureCode": null, "nextStep": "NONE" }
  ]
}
```

`400 Bad Request`:

```json
{
  "statusCode": 400,
  "message": ["media must contain no more than 10 elements"],
  "error": "Bad Request"
}
```

### 3.2 Get an upload URL

`POST /imports/17912345678901234/media/17900000000000001/upload-url`

```json
{ "contentType": "image/jpeg" }
```

`200 OK`, the file has to be sent:

```json
{
  "mediaId": "17900000000000001",
  "status": "PENDING",
  "nextStep": "UPLOAD",
  "path": "products/6f1c2a90-4b7e-4d1a-9c3f-2e8b5a7d0c11/0b8e1f52-7a3d-4c96-9e21-5d4f8a6b3c70.jpg",
  "uploadUrl": "https://<project>.supabase.co/storage/v1/object/upload/sign/product-images/products/...?token=..."
}
```

n8n then sends the file, without the integration key:

```http
PUT <uploadUrl>
Content-Type: image/jpeg

<bytes>
```

If the file is already in Storage from an earlier attempt:

```json
{ "mediaId": "17900000000000001", "status": "PENDING", "nextStep": "REGISTER", "path": "products/…/0b8e….jpg", "uploadUrl": null }
```

If it is already registered:

```json
{ "mediaId": "17900000000000001", "status": "REGISTERED", "nextStep": "NONE", "path": null, "uploadUrl": null }
```

### 3.3 Register a picture

`POST /imports/17912345678901234/media/17900000000000001/register`, empty body.
The API uses the path it issued.

`201 Created` the first time, `200 OK` when repeated:

```json
{ "mediaId": "17900000000000001", "position": 0, "status": "REGISTERED", "removed": false, "failureCode": null, "nextStep": "NONE" }
```

`400` if no file was uploaded:

```json
{ "statusCode": 400, "message": "No file was uploaded at this path", "error": "Bad Request" }
```

### 3.4 Report a failure

`POST /imports/17912345678901234/media/17900000000000002/failure`

```json
{ "code": "DOWNLOAD_FAILED" }
```

Codes: `DOWNLOAD_FAILED`, `UPLOAD_FAILED`, `UNSUPPORTED_FORMAT`, `TOO_LARGE`.

`200 OK`:

```json
{ "mediaId": "17900000000000002", "position": 1, "status": "FAILED", "removed": false, "failureCode": "DOWNLOAD_FAILED", "nextStep": "UPLOAD" }
```

A registered picture stays registered.

### 3.5 Errors

| Code | When |
|---|---|
| 400 | Invalid data, or no file at the path |
| 401 | Missing or wrong key |
| 403 | The integration is not configured |
| 404 | Unknown import or picture |
| 409 | The product is no longer a draft, or was deleted |
| 503 | Storage is not available |

```json
{ "statusCode": 409, "message": "The product is no longer a draft", "error": "Conflict" }
```

### 3.6 Changes for the admin panel

`GET /admin/products` accepts `source=INSTAGRAM`, combined with `status`. Admin
product responses add `import`, which is `null` for manual products:

```json
{
  "id": "6f1c2a90-4b7e-4d1a-9c3f-2e8b5a7d0c11",
  "name": null,
  "description": "",
  "color": "",
  "price": null,
  "category": null,
  "images": [],
  "variants": [],
  "status": "DRAFT",
  "createdAt": "2026-12-14T10:00:00.000Z",
  "updatedAt": "2026-12-14T10:00:00.000Z",
  "import": {
    "source": "INSTAGRAM",
    "permalink": "https://www.instagram.com/p/ABC123/",
    "publishedAt": "2026-12-01T15:30:00.000Z",
    "caption": "Jean nuevo ✨ Consultá talles",
    "media": [
      { "position": 0, "status": "FAILED", "removed": false, "failureCode": "DOWNLOAD_FAILED" }
    ]
  }
}
```

Public responses do not change.

## 4. Idempotency and retries

### Posts

- The product, the import and its pictures are written in one transaction.
- If two requests arrive at once, the unique key rejects the second; it reads the
  record and answers `200`.
- A repeated request changes nothing: not the caption, the picture list or any
  product field. The picture list is fixed at the first import.

### Pictures

| Situation on retry | Result |
|---|---|
| URL never requested, or nothing uploaded | New signed URL for the same path |
| File uploaded, not registered | `nextStep: REGISTER`, no second upload |
| Already registered | `200`, nothing changes |
| Two registrations at once | One image; the second answers `200` |
| `FAILED` | Back to `PENDING` with a new upload URL |
| Removed by the owner | `nextStep: NONE`, it does not come back |

The path is stable per picture, so retries do not leave loose files. It changes
only if the format changes before anything was uploaded. To verify in block 4:
Supabase issues a second signed URL for a path that has no file yet.

### Order and main picture

Registration reuses `ProductImagesService`, with two additions: it updates the
picture record inside the same transaction, and it places the image at its
carousel position while the product only has imported pictures (otherwise at the
end). The first picture registered becomes the main one. If picture 0 fails and
picture 1 arrives first, picture 1 stays as main until the owner changes it.

### What n8n does

1. `POST /imports`.
2. If `dismissed` or the status is not `DRAFT`, stop.
3. For each picture in order, follow `nextStep`.
4. On a failed request (timeout, 503), retry up to 3 times with a growing pause.
5. If a picture still fails, report it and go on with the next one.
6. The next run repeats step 1 and resumes what is pending or failed.

Wait at least 90 seconds for the first request: the free Render service sleeps.
Import posts from oldest to newest, because the store orders by creation date.

## 5. Deletion

| Action in the panel | Product and pictures | Import record | Next n8n run |
|---|---|---|---|
| Delete an imported draft | Deleted, files included | Kept, `productId` null | `dismissed: true` |
| Delete one picture | Image and file deleted | Picture marked as removed | Not sent again |
| Replace one picture | New image, old one deleted | Old one marked as removed | Not sent again |
| Publish or archive | Kept | Kept | Pictures answer `409` |

Only drafts can be deleted, as today. There is no way to import a deleted post
again in this version; the owner can load the product by hand.

## 6. Stock per size

The API and database already stored a quantity per size (0 to 100000); the panel
saved every size with stock `1`. No migration or API change was needed.

| File | Change |
|---|---|
| `SizesField.jsx` | A quantity field for each selected size |
| `productRules.js` | Keeps the saved quantity, rejects an empty one and anything that is not a whole number |
| `productList.js` | The list shows quantities and "sin stock" |
| `ProductPreview.jsx` | Sizes without units are crossed out, as in the store |
| `Data_Model.md` | Stock rule in section 3 |

- Publishing still needs at least one size. A size with `0` is allowed and shows
  as sold out.
- The store already handles `0`: product card, size selector, filters and cart.
- Quantities saved before this change are all `1` and do not mean real units. The owner has to
  review them.
- Unselecting a size and selecting it again starts its quantity over.
- The public API already returns the quantities, so real numbers will be visible
  to anyone who reads it.

## 7. Admin panel

### Incomplete drafts (block 2, implemented before any import exists)

- A product without name or category no longer breaks the list or the editor.
- A missing price is never shown as `0`.
- The list shows "Sin nombre", "Precio pendiente" and "Sin categoría"; the editor
  marks each missing field as "Pendiente".

### Partial saving (block 2)

The panel treats a `null` name, price or category as pending. It does not need to
know the origin of the product.

The API already accepts partial edits; the form is what asks for everything.

| Form | Rule |
|---|---|
| New manual product | As today: name, price and category |
| Existing manual product | As today |
| Imported draft | Empty fields are not sent. A field that already has a value cannot be emptied |

So she can save the name, later the price, and later the category and sizes. The
price, if typed, must be valid. "Falta para publicar" lists the name, price,
category and sizes still missing.

### Pending imports (block 5)

Needs the `import` field in admin responses (section 3.6, block 3). Until then the
panel cannot mark a product as imported. A consequence for stock: an imported
draft whose name, price and category are already saved, but has no sizes yet,
would start a new size at `1`. Block 3 closes this.

- List: "Instagram" mark and a filter "Importados pendientes" (drafts from
  Instagram).
- Home: number of pending imports.
- Editor: caption, publication date, link to the post and a button "Usar como
  descripción". The caption is never copied automatically.
- Pictures: how many arrived and which failed. A failed one can be uploaded by
  hand.
- Deleting an imported draft warns that the post will not be imported again.

Imported pictures do not go through the crop and resize steps of the panel, so
they can look different in the store.

## 8. Authentication

### Permissions

| With `X-Integration-Key` | |
|---|---|
| Create a draft from a post, or read the state of that import | Allowed |
| Upload and register the declared pictures of an imported draft | Allowed |
| Report a picture failure | Allowed |
| List or read products | Not allowed |
| Edit name, price, category, color, description, sizes or stock | Not allowed |
| Publish, archive or delete | Not allowed |
| Delete or reorder pictures, choose the storage path | Not allowed |
| Categories, home banner, any admin route | Not allowed |
| Database or Storage access | Not allowed |

An `IntegrationGuard` protects only the integration routes. `AdminGuard` does not
read this header, and the integration routes do not accept the admin token. The
guard compares in constant time and stays closed without a key of at least 32
characters.

Whoever has the key can create drafts and add pictures to them. There is no rate
limit in this version.

### Storage

| Place | How |
|---|---|
| Render | Environment variable `INTEGRATION_KEY` |
| Local backend | `.env`, with a different key, never committed |
| n8n | A "Header Auth" credential named `X-Integration-Key`, never typed in a node |
| Repository | Only the empty name in `.env.example` |

The key is never in `VITE_` variables, the frontend, chats or logs. Anyone with
access to n8n credentials can use it, so protect that account.

Generate it with:

```
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

### Rotation

Once a year, when someone with access leaves, or on any suspicion of exposure.
The API accepts `INTEGRATION_KEY` and, only during a rotation,
`INTEGRATION_KEY_PREVIOUS`.

1. In Render, set `INTEGRATION_KEY_PREVIOUS` to the current key and
   `INTEGRATION_KEY` to a new one. Deploy.
2. Change the credential in n8n and run the workflow once.
3. Remove `INTEGRATION_KEY_PREVIOUS` and deploy again.

If the key leaked: stop the workflow, set only the new key, deploy, update n8n and
review the drafts created recently.

## 9. Migration plan

**Condition:** no migration or database command runs until the development
Supabase project exists and the local files point to it. Today they point to
production.

### Development project (owner)

Follow [Environments](Environments.md).

- [ ] Move the frontend production values to `.env.production.local`.
- [ ] Create the Supabase project, its administrator and the `product-images`
      bucket.
- [ ] Point `backend/.env` and `frontend/.env.development.local` to it.

### In development

1. Check the project id in `DIRECT_URL` (step 4 of Environments). The database
   host is the same for both projects.
2. `npm run db:deploy` to apply the existing migrations.
3. `npx prisma migrate dev --create-only`, add the hand-written SQL, review it.
4. Apply it and run the tests of section 10.

### In production

1. Export the tables as a backup.
2. Check that no published product breaks the new rule. It must return no rows:

   ```sql
   SELECT id FROM products
   WHERE status = 'PUBLISHED' AND price <= 0;
   ```

3. Apply with `db:deploy` as in [Migrations](Environments.md#migrations). `.env`
   keeps pointing to development.
4. Deploy the API, then the panel, and only then turn on n8n.

**Going back:** the migration only relaxes columns and adds tables, so the old API
keeps working while there are no incomplete products. After importing, turn off
n8n and complete or delete those drafts before returning to the old API.

## 10. Tests

| Area | Cases |
|---|---|
| Guard | No key, wrong key, previous key, not configured; the key opens no admin route and the admin token opens no integration route |
| Import | New `201`, repeated `200`, simultaneous, deleted draft, invalid data, forbidden fields, 0 and 11 pictures |
| Pictures | Every row of the retry table, product no longer draft, order and main picture |
| Rules | Cannot publish without name, price, category or size; incomplete drafts never appear in the store |
| Manual products | Create, edit and publish as today |
| Stock | Keep quantities on save, `0` shows as sold out, invalid numbers |
| Panel | Missing price and category, saving one field at a time |
| Database (development) | Unique keys, checks, set null, Row Level Security |
| End to end | The n8n workflow run twice creates nothing new; a carousel with one broken picture resumes |

The current e2e tests simulate Prisma, so database rules need tests against the
development project.

## 11. Steps

| Block | Done when | Commit |
|---|---|---|
| 0 | The development project works with the current app; `Data_Model.md` and `Sprints.md` include the approved changes | `docs(docs): add instagram import to the data model` |
| 1 | Quantities are saved and kept, and `0` shows as sold out | `feat(front): edit stock per size` |
| 2 | A product without name, price or category can be completed step by step | `feat(front): complete incomplete drafts in steps` |
| 3 | Migration applied in development; publishing rules tested | `feat(db): add product imports` and `feat(back): allow incomplete drafts` |
| 4 | The four endpoints pass their tests and appear in Swagger with response schemas | `feat(back): add instagram import endpoints` |
| 5 | The owner finds pending imports and sees where they come from | `feat(front): manage pending imports` |
| 6 | One real post imported in production, then the full workflow | `docs(docs): document the instagram import` |

Block 1 does not depend on the rest and can be published on its own.

## Change log

| Date | Change |
|---|---|
| 2026-12-14 | First version: audit results and the approved decisions, with picture records, stock per size, partial saving and key rotation |
| 2026-12-14 | Decisions A to E approved and Instagram access confirmed. Block 1 implemented, waiting for review |
| 2026-12-14 | Block 1 closed. Block 2 implemented with partial saving (moved from block 5), waiting for review |
| 2026-12-14 | Block 2 closed. Block 0: environments documented |
