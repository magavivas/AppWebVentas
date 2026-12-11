import { describe, expect, it } from "vitest";
import { readBanner, targetOptions } from "./bannerRules";

describe("targetOptions", () => {
  it("offers the catalog, the new arrivals and the visible categories", () => {
    const options = targetOptions([
      { slug: "jeans", name: "Jeans", active: true },
      { slug: "abrigos", name: "Abrigos", active: false },
    ]);

    expect(options.map((option) => option.value)).toEqual([
      "all",
      "new",
      "jeans",
    ]);
  });
});

describe("readBanner", () => {
  const values = { title: " Verano ", linkText: " Ver ", linkTarget: "new" };

  it("trims the texts", () => {
    expect(readBanner(values).banner).toEqual({
      title: "Verano",
      linkText: "Ver",
      linkTarget: "new",
    });
  });

  it("requires the title and the button text", () => {
    expect(readBanner({ ...values, title: "  " }).error).toMatch(/título/);
    expect(readBanner({ ...values, linkText: "" }).error).toMatch(/botón/);
  });
});
