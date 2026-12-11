# Malva Store

Clothing store website: product catalog, product detail, cart and orders via WhatsApp,
plus an API to manage the catalog (in progress).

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

Other scripts: `npm run lint`, `npm run build`.

Deployment: the Vercel project's **Root Directory** must be `frontend`.

### Structure (`frontend/src`)

- `data/products.js`: local product data (until the store reads from the API).
- `services/catalog.js`: single access point to the catalog data.
- `hooks/useCart.js`: cart state, persisted in `localStorage`. Shared by the
  navbar counter, product detail and cart panel (`CartDrawer`).
- `config/store.js`: store settings, including the WhatsApp number
  and the home page texts and pictures.
- `ProductCatalog` renders the list; `ProductCard` renders one product.
- `ProductDetail` combines `ProductGallery`, `SizeSelector` and `QuantitySelector`.

## Documentation

- [Conventions](docs/Conventions.md): language, commits and branches.
- [Data model and API contract](docs/Data_Model.md)
- [Sprint 2 plan](docs/Sprint_2_Plan.md)
- [Sprint 3 plan](docs/Sprint_3_Plan.md)
- [Full-stack plan](docs/Plan_Malva_Store_Full_Stack.md) and [sprints](docs/Sprints.md) (Spanish)
