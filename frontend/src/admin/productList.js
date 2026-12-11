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

export function stockSummary({ variants }) {
  if (variants.length === 0) return "Sin talles";

  const total = variants.reduce((sum, variant) => sum + variant.stock, 0);
  if (total === 0) return "Sin stock";
  return total === 1 ? "1 unidad" : `${total} unidades`;
}
