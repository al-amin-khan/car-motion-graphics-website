import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";

/**
 * The device tiers: a coarse score over viewport, cores, memory, DPR and data
 * saving. These tests pin the crossing points so the tuning in Task 20 cannot
 * silently regress into "every phone is lite" or "nothing is ever lite".
 */

const originalWidth = window.innerWidth;

function setViewport(width: number) {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  });
}

function setDpr(dpr: number) {
  Object.defineProperty(window, "devicePixelRatio", {
    configurable: true,
    value: dpr,
  });
}

function setHardware({
  cores,
  memory,
  saveData,
}: {
  cores?: number;
  memory?: number;
  saveData?: boolean;
}) {
  if (cores !== undefined) {
    Object.defineProperty(navigator, "hardwareConcurrency", {
      configurable: true,
      value: cores,
    });
  }
  if (memory !== undefined) {
    Object.defineProperty(navigator, "deviceMemory", {
      configurable: true,
      value: memory,
    });
  }
  if (saveData !== undefined) {
    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { saveData },
    });
  }
}

function setMediaPreferences({
  reducedMotion = false,
  reducedData = false,
}: {
  reducedMotion?: boolean;
  reducedData?: boolean;
} = {}) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("prefers-reduced-motion")
        ? reducedMotion
        : query.includes("prefers-reduced-data")
          ? reducedData
          : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

afterEach(() => {
  setViewport(originalWidth);
  delete (window as { devicePixelRatio?: number }).devicePixelRatio;
  delete (navigator as { hardwareConcurrency?: number }).hardwareConcurrency;
  delete (navigator as { deviceMemory?: number }).deviceMemory;
  delete (navigator as { connection?: unknown }).connection;
  vi.unstubAllGlobals();
});

describe("deviceLite", () => {
  it("keeps a capable desktop in full motion", () => {
    setViewport(1280);
    setHardware({ cores: 8, memory: 8 });
    setMediaPreferences();

    expect(deviceLite()).toBe(false);
  });

  it("marks a low-core machine lite", () => {
    setViewport(1280);
    setHardware({ cores: 2, memory: 8 });
    setMediaPreferences();

    expect(deviceLite()).toBe(true);
  });

  it("marks a low-memory machine lite", () => {
    setViewport(1280);
    setHardware({ cores: 8, memory: 2 });
    setMediaPreferences();

    expect(deviceLite()).toBe(true);
  });

  it("marks a mid-range phone lite", () => {
    setViewport(390);
    setHardware({ cores: 4, memory: 4 });
    setMediaPreferences();

    // Small screen (+2) + modest cores (+1) + modest memory (+1).
    expect(deviceLite()).toBe(true);
  });

  it("keeps a flagship phone in full motion", () => {
    setViewport(390);
    setHardware({ cores: 8, memory: 8 });
    setMediaPreferences();

    // Small screen is only +2: a phone with headroom keeps its shaders.
    expect(deviceLite()).toBe(false);
  });

  it("keeps a high-DPR flagship phone in full motion", () => {
    setViewport(390);
    setDpr(3);
    setHardware({ cores: 8, memory: 8 });
    setMediaPreferences();

    // DPR is not scored - canvases clamp to DPR 2, so a 3x screen costs the
    // same fill rate as a 2x one.
    expect(deviceLite()).toBe(false);
  });

  it("marks a high-DPR mid-range phone lite", () => {
    setViewport(390);
    setDpr(3);
    setHardware({ cores: 4, memory: 4 });
    setMediaPreferences();

    expect(deviceLite()).toBe(true);
  });

  it("never marks a desktop lite on pixel ratio alone", () => {
    setViewport(1280);
    setDpr(4);
    setHardware({ cores: 8, memory: 8 });
    setMediaPreferences();

    expect(deviceLite()).toBe(false);
  });

  it("treats missing hardware signals as capable", () => {
    setViewport(1280);
    setMediaPreferences();

    expect(deviceLite()).toBe(false);
  });

  it("honours data saver mode", () => {
    setViewport(1280);
    setHardware({ cores: 8, memory: 8, saveData: true });
    setMediaPreferences();

    expect(deviceLite()).toBe(true);
  });

  it("honours prefers-reduced-motion as the strongest signal", () => {
    setViewport(1280);
    setHardware({ cores: 8, memory: 8 });
    setMediaPreferences({ reducedMotion: true });

    expect(deviceLite()).toBe(true);
  });
});

describe("useDeviceLite", () => {
  it("settles to the real tier after mount", () => {
    setViewport(390);
    setHardware({ cores: 4, memory: 4 });
    setMediaPreferences();

    const { result } = renderHook(() => useDeviceLite());

    expect(result.current).toBe(true);
  });

  it("stays false for a capable device", () => {
    setViewport(1280);
    setHardware({ cores: 8, memory: 8 });
    setMediaPreferences();

    const { result } = renderHook(() => useDeviceLite());

    expect(result.current).toBe(false);
  });
});
