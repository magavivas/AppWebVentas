# Sprint 2 plan: catalog API

Goal: manage categories, products, sizes and stock through the API, and serve the
public catalog. Contract and rules: [Data_Model.md](Data_Model.md).

**Out of scope:** login and image upload (Sprint 3), admin panel (Sprint 4),
connecting the store (Sprint 5).

Status: **completed**.

## Safety until Sprint 3

Admin routes have no login yet. They go through a temporary `AdminGuard` that is
closed by default: it only lets requests through where `ALLOW_UNPROTECTED_ADMIN=true`
is set (a developer's computer), and never when `NODE_ENV=production`. Sprint 3
replaces it with the real token check.

## Steps

Each step ends with its tests passing and is one commit.

| # | Step | Done when | Commit |
|---|---|---|---|
| 1 | Shared pieces: pagination, slug generator, database error mapping, temporary guard | Duplicates return 409 and missing records 404 | `feat(back): add shared pagination, errors and admin guard` |
| 2 | Categories: public list, admin list, create, edit, delete | A category with products cannot be deleted | `feat(back): add categories module` |
| 3 | Products (admin): create, edit, list with filters, detail, delete | New products are `DRAFT`; only drafts can be deleted | `feat(back): add products admin endpoints` |
| 4 | Sizes and stock: replace the list in one transaction | Repeated sizes and negative stock are rejected | `feat(back): manage product sizes and stock` |
| 5 | Publishing: change status, enforce publish rules | An incomplete product cannot be published or left incomplete | `feat(back): add product publishing rules` |
| 6 | Public catalog: list with category, search, sort and pages; detail | Only published products of active categories appear | `feat(back): add public catalog endpoints` |
| 7 | ~~Seed script~~ Skipped: the current products are test data | The database starts empty; real products are added from the admin side | none |
| 8 | Swagger descriptions and full walkthrough | Every endpoint can be tried from `/api/docs` | `docs(back): document catalog endpoints` |

## Testing

- Unit tests for business rules and endpoint tests with Supertest, using a fake
  database.
- A manual walkthrough against Supabase while it holds no real data. Test records
  are removed afterwards.
- A separate test database is not set up in this sprint.

## Decisions

- A category slug is generated when the category is created and does not change
  when it is renamed, so shared links keep working.
- Search ignores upper and lower case, but not accents.
- A published product cannot lose all its sizes or have its price set to 0.
