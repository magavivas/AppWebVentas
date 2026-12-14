// Rules of the product form. The API works in cents; the owner types pesos.

export const QUICK_SIZES = ["36", "38", "40", "42", "44", "46"];

const MAX_CENTS = 2_000_000_000;
// The largest quantity of a size that the API accepts
const MAX_STOCK = 100_000;

// Quantity of a size just selected. An imported product starts empty, so a
// quantity nobody counted is never saved.
export const defaultStock = (product) => (product?.import ? "" : "1");

// Whole units, 0 or more. null when it is not a quantity: empty is not 0.
export function parseStock(text) {
  const clean = text.trim();
  if (!/^\d+$/.test(clean)) return null;

  const units = Number(clean);
  return units <= MAX_STOCK ? units : null;
}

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
    sizes:
      product?.variants.map(({ size, stock }) => ({
        size,
        stock: String(stock),
      })) ?? [],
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

    if (!row.stock.trim()) {
      return {
        error: `Escribí la cantidad del talle ${size}. Si no quedan, poné 0.`,
      };
    }
    const stock = parseStock(row.stock);
    if (stock === null) {
      return {
        error: `La cantidad del talle ${size} tiene que ser un número entero.`,
      };
    }
    variants.push({ size, stock });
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
