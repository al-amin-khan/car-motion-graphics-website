import { describe, expect, it } from "vitest";
import { formatCounter, parseSpecNumber } from "@/lib/motion/counter";

/**
 * The Performance beat scrubs its numbers with scroll progress. These tests
 * pin the display contract: fixed decimals (a number must never change width
 * mid-scrub) and grouped thousands (the same typography as the spec sheets).
 */
describe("formatCounter", () => {
  it("keeps one decimal for a fractional figure", () => {
    expect(formatCounter(1.9, 1)).toBe("1.9");
  });

  it("drops the fraction for a whole figure", () => {
    expect(formatCounter(320, 0)).toBe("320");
  });

  it("keeps a fixed decimal width so the number never jumps mid-scrub", () => {
    expect(formatCounter(2, 1)).toBe("2.0");
    expect(formatCounter(0, 1)).toBe("0.0");
  });

  it("groups thousands the way the spec sheets do", () => {
    expect(formatCounter(1410)).toBe("1,410");
  });

  it("rounds to the requested precision instead of leaking float noise", () => {
    expect(formatCounter(0.30000000000000004, 2)).toBe("0.30");
  });
});

describe("parseSpecNumber", () => {
  it("reads a grouped spec value as a number", () => {
    expect(parseSpecNumber("1,410")).toBe(1410);
  });

  it("reads a decimal spec value", () => {
    expect(parseSpecNumber("1.9")).toBe(1.9);
  });

  it("rejects a value that is not a number", () => {
    expect(parseSpecNumber("by request")).toBeNull();
  });
});
