# Malva Store

Clothing store website: product catalog, product detail, cart and orders via WhatsApp,
plus an admin panel to manage the catalog without code. The store and the panel
use the same API.

| Folder | Contents |
|---|---|
| [`frontend/`](frontend/) | React + Vite store, published on Cloudflare |
| [`backend/`](backend/) | NestJS + Prisma API, see its [README](backend/README.md) |
| [`docs/`](docs/) | Conventions, data model and plans |

Each app has its own `package.json`: run `npm` commands inside its folder.

## Frontend

```
cd frontend
npm install
cp .env.example .env.development.local
npm run dev
```

Other scripts: `npm run lint`, `npm test`, `npm run build`.

Fill in `frontend/.env.development.local` with the values of the development
[environment](docs/Environments.md): the store needs the [API](backend/README.md) running to
show products, and the admin panel also needs the Supabase values. All of it is visible in the
browser, so the Supabase **secret** key never goes here.

| Variable | Value |
|---|---|
| `VITE_API_URL` | API address; its port is `PORT` in `backend/.env` (3000 by default) |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

Deployment: see [Publishing the store](docs/Deployment.md).

### Admin panel

At `/admin`, also linked from the footer. It needs the administrator user. It manages products (data, sizes and stock,
photos, publication), categories and the home banner.

The store shows its changes the next time it is loaded.

### Where the store data comes from

1. `components/CatalogProvider` loads the categories, every published product and
   the home banner once per visit. Pages read them with `hooks/useCatalog`.
2. `CatalogGate` shows the loading and error messages meanwhile.
3. The cart is saved in the browser. Each time the catalog arrives, items no
   longer available are removed, names and prices are updated, and the customer
   is told.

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
- [Environments](docs/Environments.md): development and production, and their variables.
- [Publishing the store](docs/Deployment.md): migrations, API and site, step by step.
- [Data model and API contract](docs/Data_Model.md)
- [Sprint 2 plan](docs/Sprint_2_Plan.md)
- [Sprint 3 plan](docs/Sprint_3_Plan.md)
- [Sprint 4 plan](docs/Sprint_4_Plan.md)
- [Sprint 5 plan](docs/Sprint_5_Plan.md)
- [Full-stack plan](docs/Plan_Malva_Store_Full_Stack.md) and [sprints](docs/Sprints.md) (Spanish)
