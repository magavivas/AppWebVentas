import { describe, expect, it } from "vitest";
import {
  BANNER_FRAMES,
  centeredPart,
  cropRect,
  initialView,
  moveView,
} from "./photoCrop";

const wide = { width: 2000, height: 1000 };
const tall = { width: 800, height: 2000 };

describe("cropRect", () => {
  it("starts with the largest centered rectangle", () => {
    expect(cropRect(wide, initialView(wide))).toEqual({
      x: 600,
      y: 0,
      width: 800,
      height: 1000,
    });
    expect(cropRect(tall, initialView(tall))).toEqual({
      x: 0,
      y: 500,
      width: 800,
      height: 1000,
    });
  });

  it("gets smaller when zooming in", () => {
    const rect = cropRect(wide, { ...initialView(wide), zoom: 2 });

    expect(rect).toEqual({ x: 800, y: 250, width: 400, height: 500 });
  });
});

describe("moveView", () => {
  it("stops at the edges and responds at once on the way back", () => {
    const atTop = moveView(tall, initialView(tall), 0, -5000);
    expect(cropRect(tall, atTop).y).toBe(0);

    expect(cropRect(tall, moveView(tall, atTop, 0, 10)).y).toBe(10);
  });
});

describe("other ratios", () => {
  it("frames the banner for computers as a wide rectangle", () => {
    const image = { width: 3000, height: 3000 };
    const rect = cropRect(image, initialView(image), BANNER_FRAMES.desktop.ratio);

    expect(rect).toMatchObject({ x: 0, width: 3000 });
    expect(rect.height).toBeCloseTo(1687.5);
    expect(rect.y).toBeCloseTo(656.25);
  });

  it("frames the banner for phones as a tall rectangle", () => {
    const image = { width: 3000, height: 3000 };

    expect(
      cropRect(image, initialView(image), BANNER_FRAMES.mobile.ratio),
    ).toEqual({ x: 600, y: 0, width: 1800, height: 3000 });
  });
});

describe("centeredPart", () => {
  const rect = { x: 100, y: 200, width: 800, height: 1000 };

  it("cuts a square from the middle of a product photo", () => {
    expect(centeredPart(rect, 1)).toEqual({ x: 100, y: 300, width: 800, height: 800 });
  });

  it("cuts a narrow strip from the middle of a banner", () => {
    const banner = { x: 0, y: 0, width: 3000, height: 2000 };

    expect(centeredPart(banner, 3 / 5)).toEqual({
      x: 900,
      y: 0,
      width: 1200,
      height: 2000,
    });
  });

  it("keeps the whole rectangle when the shape is the same", () => {
    expect(centeredPart(rect, 4 / 5)).toEqual(rect);
  });
});
