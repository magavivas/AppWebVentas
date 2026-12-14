import { formatPrice } from "../utils/formatPrice";

export const PAGE_SIZE = 20;

export const STATUSES = [
  { value: "PUBLISHED", label: "Publicado", plural: "Publicados" },
  { value: "DRAFT", label: "Borrador", plural: "Borradores" },
  { value: "ARCHIVED", label: "Archivado", plural: "Archivados" },
];

export const statusLabel = (value) =>
  STATUSES.find((status) => status.value === value)?.label ?? value;

// Query of GET /admin/products. Empty filters are left out.
export function productsQuery({ status, search, page = 1, limit = PAGE_SIZE }) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (search) params.set("search", search);
  params.set("page", page);
  params.set("limit", limit);
  return `/admin/products?${params}`;
}

export function primaryImage(product) {
  return (
    product.images.find((image) => image.isPrimary) ?? product.images[0] ?? null
  );
}

// What a row of the list says, also for a draft that still lacks data. The API
// works in cents.
export function productSummary({ name, price, category }) {
  return {
    name: name ?? "Sin nombre",
    price: price === null ? "Precio pendiente" : formatPrice(price / 100),
    category: category?.name ?? "Sin categoría",
  };
}

export function sizesSummary({ variants }) {
  if (variants.length === 0) return "Sin talles";
  const sizes = variants.map(
    ({ size, stock }) => `${size} (${stock === 0 ? "sin stock" : stock})`,
  );
  return `Talles ${sizes.join(", ")}`;
}
