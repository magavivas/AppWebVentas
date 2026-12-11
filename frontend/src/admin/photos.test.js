import { describe, expect, it } from "vitest";
import { imagesPayload, moveItem } from "./photoRules";
import { fitWithin } from "./resizeImage";

describe("photo size", () => {
  it("limits the long side and keeps the shape", () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 });
  });

  it("does not enlarge small photos", () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});

describe("photo changes", () => {
  const images = [{ id: "a" }, { id: "b" }];

  it("moves a photo, but not past the ends", () => {
    expect(moveItem(images, 1, -1)).toEqual([{ id: "b" }, { id: "a" }]);
    expect(moveItem(images, 0, -1)).toBe(images);
  });

  it("sends every photo with only what changed", () => {
    expect(imagesPayload(images)).toEqual({
      images: [{ id: "a" }, { id: "b" }],
    });
    expect(
      imagesPayload(images, {
        primaryId: "b",
        altText: { id: "a", value: "Frente" },
      }),
    ).toEqual({
      images: [
        { id: "a", altText: "Frente" },
        { id: "b", isPrimary: true },
      ],
    });
  });
});
