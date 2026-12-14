import { Canvas } from "@react-three/fiber";
import { act, cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReducedMotionProvider } from "@/components/motion/ReducedMotionProvider";
import { CanvasHost } from "@/components/webgl/CanvasHost";
import { GrainField } from "@/components/webgl/GrainField";

/*
 * R3F's Canvas needs a real WebGL context, which jsdom does not have.
 * Mock it: the tests below only care about when the canvas is mounted and
 * with which props, not about what it renders.
 */
vi.mock("@react-three/fiber", () => ({
  Canvas: vi.fn(() => null),
  useFrame: vi.fn(),
}));

const canvasMock = vi.mocked(Canvas);

/**
 * Installs a controllable `window.matchMedia` mock (jsdom has none).
 * Returns a helper that flips the query result and notifies subscribers.
 */
function installMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  let listeners: Array<() => void> = [];

  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: () => void) => {
        listeners.push(listener);
      },
      removeEventListener: (_type: string, listener: () => void) => {
        listeners = listeners.filter((entry) => entry !== listener);
      },
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );

  return {
    setMatches(next: boolean) {
      matches = next;
      act(() => {
        for (const listener of [...listeners]) listener();
      });
    },
  };
}

type ObserverCallback = (
  entries: IntersectionObserverEntry[],
  observer: IntersectionObserver,
) => void;

let observers: MockIntersectionObserver[] = [];

/**
 * Manually driven IntersectionObserver: records every instance and exposes
 * a `triggerIntersection()` helper, because jsdom does not scroll.
 */
class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin = "";
  readonly thresholds: ReadonlyArray<number> = [];
  readonly elements = new Set<Element>();
  disconnected = false;
  readonly callback: ObserverCallback;

  constructor(callback: ObserverCallback) {
    this.callback = callback;
    observers.push(this);
  }

  observe(element: Element) {
    this.elements.add(element);
  }

  unobserve(element: Element) {
    this.elements.delete(element);
  }

  disconnect() {
    this.disconnected = true;
    this.elements.clear();
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

function triggerIntersection(isIntersecting = true) {
  act(() => {
    for (const observer of [...observers]) {
      if (observer.disconnected) continue;
      const entries = [...observer.elements].map(
        (target) => ({ isIntersecting, target }) as IntersectionObserverEntry,
      );
      observer.callback(entries, observer);
    }
  });
}

function renderWithMotion(ui: ReactNode) {
  return render(<ReducedMotionProvider>{ui}</ReducedMotionProvider>);
}

beforeEach(() => {
  observers = [];
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
});

afterEach(() => {
  cleanup();
  canvasMock.mockClear();
  vi.unstubAllGlobals();
});

describe("CanvasHost", () => {
  it("does not mount its canvas until the host is in view", () => {
    installMatchMedia(false);
    renderWithMotion(
      <CanvasHost>
        <div />
      </CanvasHost>,
    );

    expect(canvasMock).not.toHaveBeenCalled();

    triggerIntersection();

    expect(canvasMock).toHaveBeenCalledTimes(1);
  });

  it("preloads once and suspends offscreen rendering without losing the canvas", () => {
    installMatchMedia(false);
    renderWithMotion(
      <CanvasHost>
        <div />
      </CanvasHost>,
    );

    triggerIntersection();

    expect(observers[0].disconnected).toBe(true);
    expect(canvasMock.mock.lastCall?.[0].frameloop).toBe("always");
    triggerIntersection(false);
    expect(canvasMock.mock.lastCall?.[0].frameloop).toBe("demand");
    triggerIntersection();
    expect(canvasMock.mock.lastCall?.[0].frameloop).toBe("always");
  });

  it("renders no canvas when the user prefers reduced motion", () => {
    installMatchMedia(true);
    renderWithMotion(
      <CanvasHost>
        <div />
      </CanvasHost>,
    );

    triggerIntersection();

    expect(canvasMock).not.toHaveBeenCalled();
    // Reduced motion never even starts observing.
    expect(observers).toHaveLength(0);
  });

  it("skips WebGL on lite devices", () => {
    installMatchMedia(false);
    // Two cores puts the device below the motion tier (lib/motion/device.ts);
    // a small viewport alone does not - capable phones keep their shaders.
    Object.defineProperty(navigator, "hardwareConcurrency", {
      configurable: true,
      value: 2,
    });

    try {
      renderWithMotion(
        <CanvasHost>
          <div />
        </CanvasHost>,
      );

      triggerIntersection();

      expect(canvasMock).not.toHaveBeenCalled();
      expect(observers).toHaveLength(0);
    } finally {
      delete (navigator as { hardwareConcurrency?: number }).hardwareConcurrency;
    }
  });

  it("clamps the pixel ratio to 2", () => {
    installMatchMedia(false);
    renderWithMotion(
      <CanvasHost>
        <div />
      </CanvasHost>,
    );

    triggerIntersection();

    const props = canvasMock.mock.calls[0][0];
    expect(props.dpr).toEqual([1, 2]);
  });

  it("keeps the decorative canvas from capturing pointer events", () => {
    installMatchMedia(false);
    renderWithMotion(
      <CanvasHost>
        <div />
      </CanvasHost>,
    );

    triggerIntersection();

    // R3F's wrapper defaults to `pointer-events: auto` inline; the host must
    // override it or the fixed grain canvas swallows every click on the page.
    const props = canvasMock.mock.calls[0][0];
    expect(props.style).toEqual({ pointerEvents: "none" });
  });

  it("allows pointer events when explicitly marked interactive", () => {
    installMatchMedia(false);
    renderWithMotion(
      <CanvasHost interactive>
        <div />
      </CanvasHost>,
    );

    triggerIntersection();

    // The opt-in lets the 3D configurator receive clicks while every other
    // decorative canvas keeps the default `none` behavior above.
    const props = canvasMock.mock.calls[0][0];
    expect(props.style).toEqual({ pointerEvents: "auto" });
  });

  it("disconnects the observer on unmount", () => {
    installMatchMedia(false);
    const { unmount } = renderWithMotion(
      <CanvasHost>
        <div />
      </CanvasHost>,
    );
    const observer = observers[0];

    expect(observer.disconnected).toBe(false);
    unmount();
    expect(observer.disconnected).toBe(true);
    expect(observer.elements.size).toBe(0);
  });
});

describe("GrainField", () => {
  it("never captures pointer events", () => {
    installMatchMedia(false);
    const { container } = renderWithMotion(<GrainField />);

    const overlay = container.querySelector("[data-grain-field]");

    expect(overlay).toHaveClass("pointer-events-none");
  });

  it("renders the grain as CSS - no WebGL, ever", () => {
    installMatchMedia(false);
    const { container } = renderWithMotion(<GrainField />);

    expect(container.querySelector("[data-grain-layer]")).not.toBeNull();
    expect(canvasMock).not.toHaveBeenCalled();
  });

  it("keeps the grain but marks it static under reduced motion", () => {
    installMatchMedia(true);
    const { container } = renderWithMotion(<GrainField />);

    expect(container.querySelector("[data-grain-layer]")).not.toBeNull();
    expect(container.querySelector("[data-static-grain]")).not.toBeNull();
    expect(canvasMock).not.toHaveBeenCalled();
  });
});
