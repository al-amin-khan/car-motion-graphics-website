import { describe, expect, it } from "vitest";
import { isMeasurable, measure } from "@/lib/motion/geometry";

describe("handoff geometry", () => {
  it("measures a missing element as an empty rect at the origin", () => {
    const rect = measure(null);
    expect(rect.x).toBe(0);
    expect(rect.y).toBe(0);
    expect(rect.width).toBe(0);
    expect(rect.height).toBe(0);
  });

  it("measures an element's border box in viewport coordinates", () => {
    const element = document.createElement("div");
    element.getBoundingClientRect = () => new DOMRect(10, 20, 300, 150);

    const rect = measure(element);
    expect(rect.x).toBe(10);
    expect(rect.y).toBe(20);
    expect(rect.width).toBe(300);
    expect(rect.height).toBe(150);
  });

  it("only treats non-empty rects as measurable", () => {
    expect(isMeasurable(new DOMRect(0, 0, 10, 10))).toBe(true);
    expect(isMeasurable(new DOMRect(0, 0, 0, 10))).toBe(false);
    expect(isMeasurable(new DOMRect(0, 0, 10, 0))).toBe(false);
  });
});
