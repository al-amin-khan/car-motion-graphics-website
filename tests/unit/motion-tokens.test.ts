import { describe, expect, it } from "vitest";
import { duration, ease } from "@/lib/motion/tokens";

describe("motion tokens", () => {
  it("exposes the duration scale in milliseconds", () => {
    expect(duration).toEqual({
      fast: 160,
      base: 320,
      slow: 640,
      cinematic: 1200,
    });
  });

  it("exposes the easing curves as CSS cubic-bezier values", () => {
    expect(ease.outExpo).toBe("cubic-bezier(0.16, 1, 0.3, 1)");
    expect(ease.inOutQuint).toBe("cubic-bezier(0.83, 0, 0.17, 1)");
  });
});
