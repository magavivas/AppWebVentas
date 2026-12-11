import { describe, expect, it } from "vitest";
import { ACTIONS, missingToPublish } from "./statusRules";

describe("product status", () => {
  it("says what is missing to publish", () => {
    expect(
      missingToPublish({
        status: 409,
        details: [
          "The price must be greater than 0",
          "The product needs at least one size",
        ],
      }),
    ).toEqual(["Un precio mayor a 0.", "Al menos un talle."]);
  });

  it("ignores other errors", () => {
    expect(missingToPublish({ status: 500 })).toEqual([]);
    expect(missingToPublish({ status: 409, details: "text" })).toEqual([]);
  });

  it("never offers the status the product already has", () => {
    for (const [current, actions] of Object.entries(ACTIONS)) {
      expect(actions.map((action) => action.status)).not.toContain(current);
    }
  });
});
