// Single access point to the catalog data.
// It reads the local data in src/data/products.js for now; once the API exists,
// only this file needs to change, not every component.
import { products } from "../data/products";

export function getProducts() {
  return products;
}

// Compared as text because the id comes from the URL (a string) and will not
// stay numeric (the database will use UUIDs).
export function getProductById(id) {
  return products.find((product) => String(product.id) === String(id)) ?? null;
}

// Unique categories, in the order they appear in the products.
export function getCategories() {
  return [...new Set(products.map((product) => product.category))];
}
