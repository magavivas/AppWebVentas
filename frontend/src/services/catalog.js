// Single access point to the catalog data.
// It reads the local data in src/data/products.js for now; once the API exists,
// only this file needs to change, not every component.
import { categories, products } from "../data/products";
import { normalizeText } from "../utils/normalizeText";

// Newest first, which is the only order the store uses.
const sortedProducts = [...products].sort((a, b) => b.id - a.id);

export function getProducts() {
  return sortedProducts;
}

// Compared as text because the id comes from the URL (a string) and will not
// stay numeric (the database will use UUIDs).
export function getProductById(id) {
  return products.find((product) => String(product.id) === String(id)) ?? null;
}

export function getCategories() {
  return categories;
}

export function getCategory(slug) {
  return categories.find((category) => category.slug === slug) ?? null;
}

export function getNewProducts(limit = 8) {
  return sortedProducts.slice(0, limit);
}

// Same category first, completed with other products.
export function getSimilarProducts(product, limit = 6) {
  const others = sortedProducts.filter((other) => other.id !== product.id);

  return [
    ...others.filter((other) => other.category === product.category),
    ...others.filter((other) => other.category !== product.category),
  ].slice(0, limit);
}

// Matches the name or the category, ignoring accents and capital letters.
export function searchProducts(term, limit = 8) {
  const query = normalizeText(term);
  if (!query) return [];

  return sortedProducts
    .filter((product) => {
      const categoryName = getCategory(product.category)?.name ?? "";
      return normalizeText(`${product.name} ${categoryName}`).includes(query);
    })
    .slice(0, limit);
}

export function isSoldOut(product) {
  return product.variants.every((variant) => variant.stock === 0);
}
