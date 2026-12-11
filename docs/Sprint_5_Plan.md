# Sprint 5 plan: connect the store to the API

Goal: the store shows what is loaded in the admin panel, instead of the sample
products in the code. The cart and the WhatsApp order keep working.
Contract and rules: [Data_Model.md](Data_Model.md).

Status: **completed**.

**Out of scope:** deployment (Sprint 6), changes in the API, and the promotion
texts of the top bar and the cart, which are reviewed later.

The prototype design listed for this sprint is already applied.

> **Do not merge into `main` until Sprint 6.** The API is not deployed yet, so
> the published store would have no products to show.

## Design decisions

- The catalog is loaded once per visit: categories, home banner and every
  published product, in pages of 50. A change made in the panel appears after
  reloading the store.
- `services/catalogApi.js` is the only place that knows the API. It converts each
  response to what the components use: price in pesos, category slug and a list
  of picture addresses with the primary one first.
- Search and filters keep running in the browser.
- The store does not send any token and does not download the login code.
- While loading, the page says so. If the API cannot be reached, it explains it
  and offers to retry, and the WhatsApp button keeps working.
- The editorial block, contact data and size guide stay in the code.

## Cart

The cart is saved in the customer's browser, so it can be older than the catalog.
When the catalog loads:

| Saved item | Result |
|---|---|
| Product no longer published, or size removed or sold out | Removed from the cart |
| Name, price or picture changed | Updated to the current one |

The cart says what was removed and which names or prices changed, so the order
sent by WhatsApp is never silently different. The message stays until the
customer closes it. Nothing is removed if the catalog could not be loaded.

## Steps

Each step ends with lint, build and tests passing, is checked in the browser and
is one commit.

| # | Step | Done when | Commit |
|---|---|---|---|
| 1 | Public API client and conversion of its responses, with tests | Every published product is read, even over 50 | `feat(front): add catalog api client` |
| 2 | Store pages read from the API, with loading and error states; sample data and pictures are removed | A product published in the panel appears in the store | `feat(front): show the catalog from the api` |
| 3 | Home banner from the API | The picture, title and link saved in the panel appear on the home page | `feat(front): show the home banner from the api` |
| 4 | Keep the saved cart up to date with the catalog | A hidden product leaves the cart with a notice | `feat(front): sync the cart with the catalog` |
| 5 | Full walkthrough and documentation | A product goes from the panel to a WhatsApp order | `docs(front): document the store data flow` |
