// What the store asks about the loaded catalog.
// The data comes from catalogApi.js, already in the shape the components use.
import { normalizeText } from "../utils/normalizeText";

export function isSoldOut(product) {
  return product.variants.every((variant) => variant.stock === 0);
}

// `products` come newest first, which is the only order the store uses
export function createCatalog({ categories = [], products = [] } = {}) {
  const getCategory = (slug) =>
    categories.find((category) => category.slug === slug) ?? null;

  return {
    getCategory,
    getCategories: () => categories,
    getProducts: () => products,
    getProductById: (id) =>
      products.find((product) => product.id === id) ?? null,
    getNewProducts: (limit = 8) => products.slice(0, limit),

    // Same category first, completed with other products
    getSimilarProducts(product, limit = 6) {
      const others = products.filter((other) => other.id !== product.id);

      return [
        ...others.filter((other) => other.category === product.category),
        ...others.filter((other) => other.category !== product.category),
      ].slice(0, limit);
    },

    // Matches the name or the category, ignoring accents and capital letters
    searchProducts(term, limit = 8) {
      const query = normalizeText(term);
      if (!query) return [];

      return products
        .filter((product) => {
          const categoryName = getCategory(product.category)?.name ?? "";
          return normalizeText(`${product.name} ${categoryName}`).includes(
            query,
          );
        })
        .slice(0, limit);
    },
  };
}
