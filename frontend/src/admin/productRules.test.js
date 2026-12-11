import { describe, expect, it } from "vitest";
import {
  formatPriceInput,
  parsePrice,
  readForm,
  toFormValues,
  uniqueColors,
} from "./productRules";

const values = {
  name: " Jean ",
  description: "",
  price: "25.000",
  categoryId: "c1",
  color: " Celeste ",
  sizes: [
    { size: "38", stock: "2" },
    { size: "", stock: "" },
    { size: "40", stock: "" },
  ],
};

describe("price in pesos", () => {
  it.each([
    ["25000", 2500000],
    ["25.000", 2500000],
    ["$ 25.000", 2500000],
    ["1.250,50", 125050],
    ["0", 0],
  ])("reads %s", (text, cents) => {
    expect(parsePrice(text)).toBe(cents);
  });

  it.each(["", "abc", "25.5", "25,000", "-3", "99999999999"])(
    "rejects %j",
    (text) => {
      expect(parsePrice(text)).toBeNull();
    },
  );

  it("shows cents back in pesos", () => {
    expect(formatPriceInput(2500000)).toBe("25.000");
    expect(formatPriceInput(125050)).toBe("1.250,50");
  });
});

describe("product form", () => {
  it("builds what the API expects", () => {
    expect(readForm(values)).toEqual({
      product: {
        name: "Jean",
        description: "",
        price: 2500000,
        categoryId: "c1",
        color: "Celeste",
      },
      variants: [
        { size: "38", stock: 2 },
        { size: "40", stock: 0 },
      ],
    });
  });

  it.each([
    [{ name: "  " }, "nombre"],
    [{ price: "mucho" }, "precio"],
    [{ categoryId: "" }, "categoría"],
    [{ sizes: [{ size: "", stock: "3" }] }, "sin talle"],
    [{ sizes: [{ size: "38", stock: "1,5" }] }, "cantidad"],
    [
      {
        sizes: [
          { size: "m", stock: "1" },
          { size: "M", stock: "1" },
        ],
      },
      "repetido",
    ],
  ])("explains what is wrong with %j", (change, word) => {
    expect(readForm({ ...values, ...change }).error).toContain(word);
  });

  it("fills the form from a saved product", () => {
    const filled = toFormValues({
      name: "Jean",
      description: "",
      price: 2500000,
      color: "",
      category: { id: "c1" },
      variants: [{ size: "38", stock: 0 }],
    });

    expect(filled).toMatchObject({
      price: "25.000",
      categoryId: "c1",
      sizes: [{ size: "38", stock: "0" }],
    });
  });

  it("lists each color once", () => {
    const products = ["Negro", "celeste", "", "negro", "Beige"].map(
      (color) => ({ color }),
    );
    expect(uniqueColors(products)).toEqual(["Beige", "celeste", "Negro"]);
  });
});
