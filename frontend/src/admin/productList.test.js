import { describe, expect, it } from "vitest";
import { primaryImage, productsQuery, stockSummary } from "./productList";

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

  it("summarizes the stock", () => {
    const summary = (...stocks) =>
      stockSummary({ variants: stocks.map((stock) => ({ stock })) });

    expect(summary()).toBe("Sin talles");
    expect(summary(0, 0)).toBe("Sin stock");
    expect(summary(1, 0)).toBe("1 unidad");
    expect(summary(2, 3)).toBe("5 unidades");
  });
});
