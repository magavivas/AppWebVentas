import { describe, expect, it } from "vitest";
import { moveCategory, nextDisplayOrder } from "./categoryOrder";

const list = (...orders) =>
  orders.map((displayOrder, index) => ({ id: `c${index}`, displayOrder }));

describe("category order", () => {
  it("swaps two neighbours and saves only those", () => {
    expect(moveCategory(list(0, 1, 2), 2, -1)).toEqual([
      { id: "c2", displayOrder: 1 },
      { id: "c1", displayOrder: 2 },
    ]);
  });

  it("numbers categories that share the same order", () => {
    expect(moveCategory(list(0, 0, 0), 0, 1)).toEqual([
      { id: "c0", displayOrder: 1 },
      { id: "c2", displayOrder: 2 },
    ]);
  });

  it("does nothing past the ends", () => {
    expect(moveCategory(list(0, 1), 0, -1)).toEqual([]);
    expect(moveCategory(list(0, 1), 1, 1)).toEqual([]);
  });

  it("puts a new category last", () => {
    expect(nextDisplayOrder([])).toBe(0);
    expect(nextDisplayOrder(list(0, 7, 3))).toBe(8);
  });
});
