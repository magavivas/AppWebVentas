# Sprint 6 plan: testing and publication

Goal: the store and the admin panel work on the internet, and the owner uses them
from a phone.

**Out of scope:** new features, orders or sales records, and a custom domain.

## Decisions to confirm

| Topic | Proposal | Why |
|---|---|---|
| Site hosting | Move from Vercel to Cloudflare Pages | The [Vercel Hobby plan is for non-commercial use only](https://vercel.com/docs/limits/fair-use-guidelines), and this is a store. The alternative is paying for Vercel Pro. Read the Cloudflare terms before moving |
| API hosting | Render, free plan, Oregon (next to the database) | No cost to start. See the limit below |
| Database and pictures | The same Supabase project used while developing | The loaded products are already there |
| Swagger | Off in production | Nobody needs it there |

Moving the site changes its address (`malva-store.vercel.app` stops being the
current one).

## Limits of the free plans

- **Render** [stops a free service after 15 minutes without visits](https://render.com/docs/free)
  and takes about a minute to start again. The first visitor waits that long to
  see products. A paid instance avoids it. Pinging it to keep it awake is against
  its rules.
- **Supabase** [pauses a free project after a week of low activity](https://supabase.com/docs/guides/platform/free-project-pausing).
  It is restored by hand from its dashboard.
- Sharing one Supabase project means that tests made on a computer change what
  customers see. After publishing, test with products left as draft.

## Before publishing (owner)

- [ ] Decide about "Envío gratis a partir de $100.000" (top bar and cart).
- [ ] Review the size guide measurements.
- [ ] Load the real products, with stock and own photos.
- [ ] Remove the test pictures and products.

## Steps

| # | Step | Done when | Commit |
|---|---|---|---|
| 1 | Test every flow below by hand and fix what fails | Every flow passes | one `fix` commit per problem |
| 2 | Prepare the API for production: Swagger off, Node version fixed | It starts with `npm run build` and `npm run start:prod` | `feat(back): prepare for production` |
| 3 | Publish the API on Render | `/api/v1/health` answers `database: up` | none |
| 4 | Publish the site and merge into `main` | The store shows the products on the internet | `docs: ...` if the address changes |
| 5 | Verify in production from a real phone, and document it | The owner loads a product from her phone and receives a test order | `docs: document the deployment` |

## Flows to test

| Area | Flows |
|---|---|
| Access | Login, wrong password, logout, `/admin` without a session |
| Categories | Create, repeated name, rename, order, hide, delete with and without products |
| Products | Create, edit, missing data, publish, hide, archive, delete a draft, search and filter |
| Photos | Several at once, from a phone, order, primary, description, delete |
| Home banner | Picture, title, button text and destination, remove the picture |
| Store | Home, new arrivals, categories, size and color filters, search, product page |
| Cart | Add, change quantity, remove, empty, reload, WhatsApp order, changes made in the panel |
| Failures | API stopped, old or wrong links |

## Production configuration

Secrets are typed in each service's dashboard, never committed or shared in a chat.

| Where | Variables |
|---|---|
| Render | `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `ADMIN_USER_ID`, `FRONTEND_URL` (exact site address, no final `/`), `NODE_ENV=production` |
| Site host | `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` |

The site's root directory is `frontend`, the API's is `backend`. Set the variables
**before** merging into `main`.
