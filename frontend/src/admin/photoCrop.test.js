import { describe, expect, it } from "vitest";
import { cropRect, initialView, moveView } from "./photoCrop";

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
