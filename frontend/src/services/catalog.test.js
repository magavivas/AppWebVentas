import { describe, expect, it } from "vitest";
import { createCatalog, isSoldOut } from "./catalog";

const product = (id, category, name = "Prenda", stock = 1) => ({
  id,
  name,
  category,
  variants: [{ size: "38", stock }],
});

const catalog = createCatalog({
  categories: [{ name: "Pantalón", slug: "pantalon" }],
  products: [
    product("c", "short", "Short lila"),
    product("b", "pantalon", "Oxford"),
    product("a", "pantalon", "Recto"),
  ],
});

const ids = (products) => products.map((item) => item.id);

describe("createCatalog", () => {
  it("finds a product by its id", () => {
    expect(catalog.getProductById("b").name).toBe("Oxford");
    expect(catalog.getProductById("1")).toBeNull();
  });

  it("suggests the same category first", () => {
    const similar = catalog.getSimilarProducts(catalog.getProductById("a"));

    expect(ids(similar)).toEqual(["b", "c"]);
  });

  it("searches names and categories ignoring accents", () => {
    expect(ids(catalog.searchProducts("LILA"))).toEqual(["c"]);
    expect(ids(catalog.searchProducts("pantalon"))).toEqual(["b", "a"]);
    expect(catalog.searchProducts("  ")).toEqual([]);
  });

  it("is empty before the data arrives", () => {
    expect(createCatalog().getNewProducts()).toEqual([]);
  });
});

describe("isSoldOut", () => {
  it("is true only without stock in every size", () => {
    expect(isSoldOut(product("a", "short", "x", 0))).toBe(true);
    expect(isSoldOut(product("a", "short", "x", 2))).toBe(false);
  });
});
