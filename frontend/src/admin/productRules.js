// Rules of the product form. The API works in cents; the owner types pesos.

export const QUICK_SIZES = ["36", "38", "40", "42", "44", "46"];

const MAX_CENTS = 2_000_000_000;
// The panel only lists the sizes. The API still keeps a quantity per size, and
// every listed size is saved as available. A size that is gone is removed.
export const AVAILABLE_STOCK = 1;

// "25000", "25.000" or "1.250,50" into cents. null when it is not a price.
export function parsePrice(text) {
  const clean = text.replace(/[\s$]/g, "");
  // Dots are only accepted between groups of three digits
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(clean)) return null;

  const cents = Math.round(
    Number(clean.replace(/\./g, "").replace(",", ".")) * 100,
  );
  return cents <= MAX_CENTS ? cents : null;
}

export function formatPriceInput(cents) {
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function toFormValues(product) {
  return {
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product ? formatPriceInput(product.price) : "",
    categoryId: product?.category.id ?? "",
    color: product?.color ?? "",
    sizes: product?.variants.map(({ size }) => ({ size })) ?? [],
  };
}

// Returns { error } with a message for the owner, or { product, variants }
export function readForm(values) {
  const name = values.name.trim();
  if (!name) return { error: "Escribí el nombre del producto." };

  const price = parsePrice(values.price);
  if (price === null) {
    return { error: "Escribí el precio en pesos, por ejemplo 25.000." };
  }

  if (!values.categoryId) return { error: "Elegí una categoría." };

  const variants = [];
  const seen = new Set();
  for (const row of values.sizes) {
    const size = row.size.trim();
    // A row left empty is ignored
    if (!size) continue;

    if (seen.has(size.toLowerCase())) {
      return { error: `El talle ${size} está repetido.` };
    }
    seen.add(size.toLowerCase());
    variants.push({ size, stock: AVAILABLE_STOCK });
  }

  return {
    product: {
      name,
      description: values.description.trim(),
      price,
      categoryId: values.categoryId,
      color: values.color.trim(),
    },
    variants,
  };
}

// Colors already in use, once each, so near duplicates are not created
export function uniqueColors(products) {
  const colors = new Map();
  for (const { color } of products) {
    if (color && !colors.has(color.toLowerCase())) {
      colors.set(color.toLowerCase(), color);
    }
  }
  return [...colors.values()].sort((a, b) => a.localeCompare(b, "es"));
}
