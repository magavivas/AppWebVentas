# Malva Store

Clothing store website: product catalog, product detail, cart and orders via WhatsApp.

## Development

```
npm install
cp .env.example .env
npm run dev
```

Other scripts: `npm run lint`, `npm run build`.

## Structure

- `src/data/products.js`: local product data (until the API exists).
- `src/services/catalog.js`: single access point to the catalog data.
- `src/hooks/useCart.js`: cart state, persisted in `localStorage`. Shared by the
  navbar counter, product detail and cart page.
- `src/config/store.js`: store settings, including the WhatsApp number.
- `ProductCatalog` renders the list; `ProductCard` renders one product.
- `ProductDetail` combines `ProductGallery`, `SizeSelector` and `QuantitySelector`.

## Documentation

- [Conventions](docs/Conventions.md): language, commits and branches.
- [Data model and API contract](docs/Data_Model.md)
- [Full-stack plan](docs/Plan_Malva_Store_Full_Stack.md) and [sprints](docs/Sprints.md) (Spanish)
