import { describe, expect, it } from "vitest";
import { primaryImage, productsQuery, sizesSummary } from "./productList";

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

  it("lists the sizes", () => {
    const summary = (...sizes) =>
      sizesSummary({ variants: sizes.map((size) => ({ size })) });

    expect(summary()).toBe("Sin talles");
    expect(summary("38")).toBe("Talles 38");
    expect(summary("S", "M", "L")).toBe("Talles S, M, L");
  });
});
