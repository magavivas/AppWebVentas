import { describe, expect, it } from "vitest";
import { loadCatalog, loadHomeBanner, toStoreProduct } from "./catalogApi";

const apiProduct = (id, changes = {}) => ({
  id,
  name: "Jean",
  description: "",
  color: "Azul",
  price: 2500000,
  category: { id: "c1", name: "Jeans", slug: "jeans" },
  images: [],
  variants: [{ id: "v1", size: "38", stock: 2, position: 0 }],
  ...changes,
});

// Answers each address with the given body; anything else is a 404
const fakeFetch = (routes) => async (url) => ({
  ok: url in routes,
  status: url in routes ? 200 : 404,
  json: async () => routes[url],
});

describe("toStoreProduct", () => {
  it("converts the price, category and sizes", () => {
    expect(toStoreProduct(apiProduct("p1"))).toMatchObject({
      price: 25000,
      category: "jeans",
      variants: [{ size: "38", stock: 2 }],
    });
  });

  it("puts the primary picture first and keeps the order of the rest", () => {
    const images = [
      { url: "b", position: 1, isPrimary: false },
      { url: "c", position: 2, isPrimary: true },
      { url: "a", position: 0, isPrimary: false },
    ];

    expect(toStoreProduct(apiProduct("p1", { images })).images).toEqual([
      "c",
      "a",
      "b",
    ]);
  });
});

describe("loadCatalog", () => {
  const categories = [{ id: "c1", name: "Jeans", slug: "jeans" }];
  const page = (number) => `api/products?page=${number}&limit=50`;

  it("reads every page of products", async () => {
    const first = Array.from({ length: 50 }, (_, i) => apiProduct(`a${i}`));
    const fetchImpl = fakeFetch({
      "api/categories": categories,
      [page(1)]: { items: first, total: 51 },
      [page(2)]: { items: [apiProduct("last")], total: 51 },
    });

    const catalog = await loadCatalog({ baseUrl: "api", fetchImpl });

    expect(catalog.products).toHaveLength(51);
    expect(catalog.products.at(-1).id).toBe("last");
    expect(catalog.categories).toEqual([{ name: "Jeans", slug: "jeans" }]);
  });

  it("accepts an empty catalog", async () => {
    const fetchImpl = fakeFetch({
      "api/categories": [],
      [page(1)]: { items: [], total: 0 },
    });

    await expect(loadCatalog({ baseUrl: "api", fetchImpl })).resolves.toEqual({
      categories: [],
      products: [],
    });
  });

  it("fails when the API answers with an error", async () => {
    await expect(
      loadCatalog({ baseUrl: "api", fetchImpl: fakeFetch({}) }),
    ).rejects.toThrow("404");
  });
});

describe("loadHomeBanner", () => {
  it("uses an empty picture when there is none", async () => {
    const fetchImpl = fakeFetch({
      "api/home-banner": {
        title: "Verano",
        linkText: "Ver",
        linkTarget: "all",
        imageUrl: null,
      },
    });

    await expect(
      loadHomeBanner({ baseUrl: "api", fetchImpl }),
    ).resolves.toEqual({
      title: "Verano",
      linkText: "Ver",
      linkTarget: "all",
      image: "",
      mobileImage: "",
    });
  });

  it("brings the picture framed for phones", async () => {
    const fetchImpl = fakeFetch({
      "api/home-banner": {
        title: "Verano",
        linkText: "Ver",
        linkTarget: "all",
        imageUrl: "https://cdn/wide.jpg",
        mobileImageUrl: "https://cdn/tall.jpg",
      },
    });

    await expect(
      loadHomeBanner({ baseUrl: "api", fetchImpl }),
    ).resolves.toMatchObject({
      image: "https://cdn/wide.jpg",
      mobileImage: "https://cdn/tall.jpg",
    });
  });
});
