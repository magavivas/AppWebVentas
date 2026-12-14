# Malva Store

**Online clothing store with an admin panel, built full stack.** Customers browse the catalog, pick size and
quantity, and send their order over WhatsApp. The store owner manages products, stock, photos and the home banner
from an admin panel, without touching code.

🌐 **Live store:** [malva-store.malvastore.workers.dev](https://malva-store.malvastore.workers.dev)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%C2%B7%20Auth%20%C2%B7%20Storage-3ECF8E?logo=supabase&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)

![Home](docs/screenshots/inicio.png)

## Screenshots

| Catalog | Product detail |
|---|---|
| ![Catalog](docs/screenshots/catalogo.png) | ![Product detail](docs/screenshots/producto.png) |

| Cart and WhatsApp order | Mobile |
|---|---|
| ![Cart](docs/screenshots/carrito.png) | <img src="docs/screenshots/celular.png" width="260" alt="Mobile home"> |

## Features

**Store**
- Catalog by category, with size and color filters and search.
- Product detail with photo gallery, size and quantity selection, and stock per size.
- Cart saved in the browser. When the catalog reloads, unavailable items are removed and prices are updated.
- Order sent over WhatsApp with an itemized summary.
- Responsive design for desktop and mobile.

**Admin panel** (`/admin`)
- Sign in with Supabase Auth; only the administrator user has access.
- Create, edit and publish products (draft or published), with sizes, stock and photos.
- Manage categories and the home banner, with separate desktop and mobile images.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router |
| Backend | NestJS, TypeScript, Prisma ORM, REST API documented with Swagger |
| Data | PostgreSQL on Supabase; Supabase Storage for product photos |
| Auth | Supabase Auth (JWT verified by the API on admin routes) |
| Testing | Vitest (unit and end-to-end tests on the API) |
| Hosting | Cloudflare Workers (store and panel), Render (API) |

## Architecture

```text
Browser (React store + admin panel)  ──>  Cloudflare Workers (static files)
        │
        └── REST /api/v1  ──>  NestJS API (Render)
                                  ├── Prisma  ──>  PostgreSQL (Supabase)
                                  ├── Supabase Storage (product photos)
                                  └── Supabase Auth (admin token check)
```

**Data model:** `Category` 1─N `Product` 1─N `ProductImage` and `ProductVariant` (size + stock), plus `HomeBanner`.
Details in [Data model and API contract](docs/Data_Model.md).

## Getting started

| Folder | Contents |
|---|---|
| [`frontend/`](frontend/) | React + Vite store and admin panel |
| [`backend/`](backend/) | NestJS + Prisma API, see its [README](backend/README.md) |
| [`docs/`](docs/) | Conventions, data model, environments, deployment and sprint plans |

Each app has its own `package.json`: run `npm` commands inside its folder.

### Frontend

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

#### Admin panel

At `/admin`, also linked from the footer. It needs the administrator user. It manages products (data, sizes and stock,
photos, publication), categories and the home banner.

The store shows its changes the next time it is loaded.

#### Where the store data comes from

1. `components/CatalogProvider` loads the categories, every published product and
   the home banner once per visit. Pages read them with `hooks/useCatalog`.
2. `CatalogGate` shows the loading and error messages meanwhile.
3. The cart is saved in the browser. Each time the catalog arrives, items no
   longer available are removed, names and prices are updated, and the customer
   is told.

#### Structure (`frontend/src`)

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

## Author

**Magali Vivas Garay**, Systems Analyst (UTN FRC). I designed and built the whole project: frontend, backend, data model
and deployment.

[LinkedIn](https://www.linkedin.com/in/magali-vivas-garay-923495427) · [GitHub](https://github.com/magavivas)
