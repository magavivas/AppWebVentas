// Punto único de acceso a los datos del catálogo.
// Hoy lee los datos locales de src/data/productos.js; cuando exista la API,
// solo habrá que adaptar este archivo y no cada componente.
import { productos } from "../data/productos";

export function getProducts() {
  return productos;
}

// Se compara como texto porque el id llega desde la URL (string) y en el
// futuro puede dejar de ser numérico (por ejemplo, un UUID de la base de datos).
export function getProductById(id) {
  return productos.find((product) => String(product.id) === String(id)) ?? null;
}

// Categorías sin repetir, en el orden en que aparecen en los productos.
export function getCategories() {
  return [...new Set(productos.map((product) => product.categoria))];
}
