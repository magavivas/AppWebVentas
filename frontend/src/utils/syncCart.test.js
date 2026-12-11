import { describe, expect, it } from "vitest";
import { syncCart } from "./syncCart";

const product = {
  id: "p1",
  name: "Jean",
  price: 25000,
  images: ["a.jpg"],
  variants: [
    { size: "38", stock: 2 },
    { size: "40", stock: 0 },
  ],
};

const item = (changes = {}) => ({
  productId: "p1",
  name: "Jean",
  price: 25000,
  image: "a.jpg",
  size: "38",
  quantity: 3,
  ...changes,
});

describe("syncCart", () => {
  it("leaves an up to date cart untouched", () => {
    const items = [item()];
    const result = syncCart(items, [product]);

    expect(result.items).toBe(items);
    expect(result.notices).toEqual([]);
  });

  it.each([
    ["unpublished product", { productId: "gone" }],
    ["removed size", { size: "44" }],
    ["sold out size", { size: "40" }],
  ])("removes an %s and says so", (_case, changes) => {
    const result = syncCart([item(changes)], [product]);

    expect(result.items).toEqual([]);
    expect(result.notices[0]).toMatch(/ya no está disponible/);
  });

  it("updates price and name, keeping the quantity", () => {
    const old = item({ name: "Jean viejo", price: 20000 });
    const result = syncCart([old], [product]);

    expect(result.items).toEqual([item()]);
    expect(result.notices).toHaveLength(2);
    expect(result.notices[1]).toMatch(/antes.*20\.000.*ahora.*25\.000/);
  });

  it("updates the picture without a message", () => {
    const result = syncCart([item({ image: "old.jpg" })], [product]);

    expect(result.items).toEqual([item()]);
    expect(result.notices).toEqual([]);
  });
});
