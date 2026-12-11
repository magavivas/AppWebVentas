// Sample catalog until the store is connected to the API.
// A higher id means a newer product.

export const categories = [
  { name: "Jeans", slug: "jeans" },
  { name: "Short", slug: "short" },
];

// stockToSizes([36, 38], [2, 0]) -> [{ size: "36", stock: 2 }, ...]
const stockToSizes = (sizes, stock) =>
  sizes.map((size, index) => ({ size: String(size), stock: stock[index] }));

const SIZES = [36, 38, 40, 42, 44];

export const products = [
  {
    id: 1,
    name: "Jean Mom Azul",
    price: 25000,
    color: "Azul",
    category: "jeans",
    description: "Jean mom fit de tiro alto confeccionado en denim rígido.",
    images: ["/jeans.webp", "/jeans2.jpg"],
    variants: stockToSizes([36, 38, 40], [2, 3, 2]),
  },
  {
    id: 2,
    name: "Jean Recto Negro",
    price: 28000,
    color: "Negro",
    category: "jeans",
    description: "Jean recto de tiro alto confeccionado en denim rígido.",
    images: [],
    variants: stockToSizes([38, 40, 42], [2, 2, 1]),
  },
  {
    id: 4,
    name: "Jean Wide Leg Celeste",
    price: 52900,
    color: "Celeste",
    category: "jeans",
    description: "Jean de pierna ancha y tiro alto.",
    images: [],
    variants: stockToSizes(SIZES, [2, 4, 5, 3, 0]),
  },
  {
    id: 5,
    name: "Short de Jean Celeste",
    price: 32900,
    color: "Celeste",
    category: "short",
    description: "Short de jean de tiro alto.",
    images: [],
    variants: stockToSizes(SIZES, [2, 3, 3, 2, 1]),
  },
  {
    id: 6,
    name: "Short Mom Negro",
    price: 31900,
    color: "Negro",
    category: "short",
    description: "Short mom de calce cómodo.",
    images: [],
    variants: stockToSizes(SIZES, [1, 2, 2, 1, 0]),
  },
  {
    id: 7,
    name: "Short Sastrero Lila",
    price: 34900,
    color: "Lila",
    category: "short",
    description: "Short sastrero de tiro alto.",
    images: [],
    variants: stockToSizes(SIZES, [0, 0, 0, 0, 0]),
  },
];
