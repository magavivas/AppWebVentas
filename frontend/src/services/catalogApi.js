// The only place that knows the public API (docs/Data_Model.md). It converts the
// responses to what the store components use. No token and no admin code, so
// customers do not download the login library.

const PAGE_SIZE = 50; // the largest page the API allows

async function getJson(url, fetchImpl) {
  const response = await fetchImpl(url);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.json();
}

export function toStoreProduct(product) {
  // The primary picture goes first; the rest keep the order of the gallery
  const images = [...product.images].sort(
    (a, b) => b.isPrimary - a.isPrimary || a.position - b.position,
  );

  return {
    id: product.id,
    name: product.name,
    description: product.description,
    color: product.color,
    price: product.price / 100, // the API uses cents
    category: product.category.slug,
    images: images.map((image) => image.url),
    variants: product.variants.map(({ size, stock }) => ({ size, stock })),
  };
}

// Every published product, newest first
async function loadProducts(baseUrl, fetchImpl) {
  const products = [];
  let page = 1;
  let result;

  do {
    result = await getJson(
      `${baseUrl}/products?page=${page}&limit=${PAGE_SIZE}`,
      fetchImpl,
    );
    products.push(...result.items);
    page += 1;
  } while (result.items.length > 0 && products.length < result.total);

  return products.map(toStoreProduct);
}

export async function loadCatalog({
  baseUrl = import.meta.env.VITE_API_URL,
  fetchImpl = fetch,
} = {}) {
  const [categories, products] = await Promise.all([
    getJson(`${baseUrl}/categories`, fetchImpl),
    loadProducts(baseUrl, fetchImpl),
  ]);

  return {
    categories: categories.map(({ name, slug }) => ({ name, slug })),
    products,
  };
}

export async function loadHomeBanner({
  baseUrl = import.meta.env.VITE_API_URL,
  fetchImpl = fetch,
} = {}) {
  const { title, linkText, linkTarget, imageUrl, mobileImageUrl } = await getJson(
    `${baseUrl}/home-banner`,
    fetchImpl,
  );

  // Same fields as HOME_BANNER in config/store.js
  // The picture framed for phones is optional: without it the other is used
  return {
    title,
    linkText,
    linkTarget,
    image: imageUrl ?? "",
    mobileImage: mobileImageUrl ?? "",
  };
}
