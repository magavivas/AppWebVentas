# Malva Store

Clothing store website: product catalog, product detail, cart and orders via WhatsApp,
plus an admin panel and an API to manage the catalog. The store does not read from
the API yet.

| Folder | Contents |
|---|---|
| [`frontend/`](frontend/) | React + Vite store, deployed on Vercel |
| [`backend/`](backend/) | NestJS + Prisma API, see its [README](backend/README.md) |
| [`docs/`](docs/) | Conventions, data model and plans |

Each app has its own `package.json`: run `npm` commands inside its folder.

## Frontend

```
cd frontend
npm install
cp .env.example .env
npm run dev
```

Other scripts: `npm run lint`, `npm test`, `npm run build`.

Fill in `frontend/.env` before using the admin panel. All of it is visible in the
browser, so the Supabase **secret** key never goes here.

| Variable | Value |
|---|---|
| `VITE_API_URL` | API address; its port is `PORT` in `backend/.env` (3000 by default) |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

Deployment: the Vercel project's **Root Directory** must be `frontend`.

### Admin panel

At `/admin`, also linked from the footer. It needs the [API](backend/README.md)
running and the administrator user. It manages products (data, sizes and stock,
photos, publication), categories and the home banner.

Its changes are saved in the database, but the store does not show them until it
reads from the API.

### Structure (`frontend/src`)

- `admin/`: admin panel, downloaded only when opened. Rules without screens
  (`*Rules.js` and similar) have their tests next to them.
- `services/catalogApi.js`: reads the public API; `services/catalog.js` answers
  questions about what was loaded.
- `hooks/useCart.js`: cart state, persisted in `localStorage`. Shared by the
  navbar counter, product detail and cart panel (`CartDrawer`).
- `config/store.js`: store settings, including the WhatsApp number
  and the fixed block at the bottom of the home page. The banner at the top is
  edited in the admin panel.
- `ProductCatalog` renders the list; `ProductCard` renders one product.
- `ProductDetail` combines `ProductGallery`, `SizeSelector` and `QuantitySelector`.

## Documentation

- [Conventions](docs/Conventions.md): language, commits and branches.
- [Data model and API contract](docs/Data_Model.md)
- [Sprint 2 plan](docs/Sprint_2_Plan.md)
- [Sprint 3 plan](docs/Sprint_3_Plan.md)
- [Sprint 4 plan](docs/Sprint_4_Plan.md)
- [Full-stack plan](docs/Plan_Malva_Store_Full_Stack.md) and [sprints](docs/Sprints.md) (Spanish)
