import { describe, expect, it } from "vitest";
import { formatPrice } from "../utils/formatPrice";
import {
  primaryImage,
  productSummary,
  productsQuery,
  sizesSummary,
} from "./productList";

describe("admin product list", () => {
  it("leaves empty filters out of the query", () => {
    expect(productsQuery({})).toBe("/admin/products?page=1&limit=20");
    expect(
      productsQuery({ status: "DRAFT", search: "mom & azul", page: 2 }),
    ).toBe(
      "/admin/products?status=DRAFT&search=mom+%26+azul&page=2&limit=20",
    );
  });

  it("picks the primary image, or none", () => {
    const images = [{ id: 1 }, { id: 2, isPrimary: true }];
    expect(primaryImage({ images }).id).toBe(2);
    expect(primaryImage({ images: [] })).toBeNull();
  });

  it("says what a draft still lacks, and shows a price of 0 as a price", () => {
    expect(
      productSummary({ name: null, price: null, category: null }),
    ).toEqual({
      name: "Sin nombre",
      price: "Precio pendiente",
      category: "Sin categoría",
    });
    expect(
      productSummary({ name: "Jean", price: 0, category: { name: "Jeans" } }),
    ).toEqual({ name: "Jean", price: formatPrice(0), category: "Jeans" });
  });

  it("lists the sizes", () => {
    const summary = (...variants) => sizesSummary({ variants });

    expect(summary()).toBe("Sin talles");
    expect(summary({ size: "38", stock: 3 })).toBe("Talles 38 (3)");
    expect(
      summary({ size: "S", stock: 1 }, { size: "M", stock: 0 }),
    ).toBe("Talles S (1), M (sin stock)");
  });
});
