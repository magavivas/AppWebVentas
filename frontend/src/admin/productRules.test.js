import { describe, expect, it } from "vitest";
import {
  defaultStock,
  formatPriceInput,
  parsePrice,
  parseStock,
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
    { size: "38", stock: "3" },
    { size: "", stock: "" },
    { size: "40", stock: "0" },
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
        { size: "38", stock: 3 },
        { size: "40", stock: 0 },
      ],
    });
  });

  it.each([
    [{ name: "  " }, "nombre"],
    [{ price: "mucho" }, "precio"],
    [{ categoryId: "" }, "categoría"],
    [
      {
        sizes: [
          { size: "m", stock: "1" },
          { size: "M", stock: "1" },
        ],
      },
      "repetido",
    ],
    [{ sizes: [{ size: "38", stock: "" }] }, "Escribí la cantidad"],
    [{ sizes: [{ size: "38", stock: "  " }] }, "Escribí la cantidad"],
    [{ sizes: [{ size: "38", stock: "-1" }] }, "número entero"],
    [{ sizes: [{ size: "38", stock: "1,5" }] }, "número entero"],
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
      variants: [{ size: "38", stock: 7 }],
    });

    expect(filled).toMatchObject({
      price: "25.000",
      categoryId: "c1",
      sizes: [{ size: "38", stock: "7" }],
    });
  });

  it("keeps the saved quantities when editing something else", () => {
    const variants = [
      { size: "38", stock: 7 },
      { size: "40", stock: 0 },
      { size: "42", stock: 100000 },
    ];
    const filled = toFormValues({
      name: "Jean",
      description: "",
      price: 2500000,
      color: "",
      category: { id: "c1" },
      variants,
    });

    expect(readForm({ ...filled, name: "Jean Mom" }).variants).toEqual(
      variants,
    );
  });

  it("starts a new size with 1, or empty on an imported product", () => {
    expect(defaultStock(undefined)).toBe("1");
    expect(defaultStock({ import: null })).toBe("1");
    expect(defaultStock({ import: { source: "INSTAGRAM" } })).toBe("");
  });

  it.each([
    ["0", 0],
    [" 12 ", 12],
    ["100000", 100000],
    ["", null],
    ["100001", null],
    ["1.000", null],
    ["dos", null],
  ])("reads the quantity %j", (text, units) => {
    expect(parseStock(text)).toBe(units);
  });

  it("lists each color once", () => {
    const products = ["Negro", "celeste", "", "negro", "Beige"].map(
      (color) => ({ color }),
    );
    expect(uniqueColors(products)).toEqual(["Beige", "celeste", "Negro"]);
  });
});
