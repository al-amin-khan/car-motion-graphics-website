import { Canvas } from "@react-three/fiber";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { createRef, type RefObject } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReducedMotionProvider } from "@/components/motion/ReducedMotionProvider";
import {
  Configurator3D,
  ROTATION_LIMIT,
  ROTATION_STEP,
  type Configurator3DHandle,
} from "@/components/model/Configurator3D";
import type { WheelId } from "@/lib/configurator/wheels";

/*
 * jsdom has no WebGL, so R3F's Canvas is mocked out. These tests cover the DOM
 * contract (rotation, drag, capability gates) and never execute scene code.
 */
vi.mock("@react-three/fiber", () => ({
  Canvas: vi.fn(() => null),
  useFrame: vi.fn(),
}));

const canvasMock = vi.mocked(Canvas);

/** Installs jsdom's missing matchMedia with a controllable result. */
function installMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners: Array<() => void> = [];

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
        const index = listeners.indexOf(listener);
        if (index >= 0) listeners.splice(index, 1);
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

/** Manually driven IntersectionObserver: jsdom does not scroll. */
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

function renderViewer(
  ref?: RefObject<Configurator3DHandle | null>,
  onUnsupported?: () => void,
) {
  const props = {
    segment: "hypercar" as const,
    paintHex: "#c8b48c",
    trimId: "base",
    baseTrimId: "base",
    wheelId: "turbine" as WheelId,
    onUnsupported,
  };
  const view = render(
    <ReducedMotionProvider>
      <Configurator3D {...props} ref={ref} />
    </ReducedMotionProvider>,
  );
  return {
    ...view,
    wrapper: view.container.querySelector<HTMLElement>("[data-config-3d]"),
  };
}

beforeEach(() => {
  observers = [];
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  // Inertia must not advance between synchronous drag assertions.
  vi.stubGlobal("requestAnimationFrame", vi.fn(() => 0));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  // jsdom's getContext is unimplemented; a dummy context keeps the normal
  // capability check from logging noise (the unsupported test overrides it).
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    {} as RenderingContext,
  );
});

afterEach(() => {
  cleanup();
  canvasMock.mockClear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Configurator3D", () => {
  it("steps rotation by 0.12 and clamps at the limit", () => {
    installMatchMedia(false);
    const ref = createRef<Configurator3DHandle>();
    const { wrapper } = renderViewer(ref);

    expect(wrapper).toHaveAttribute("data-rotation", "0.000");

    act(() => ref.current?.step(1));
    expect(wrapper).toHaveAttribute("data-rotation", ROTATION_STEP.toFixed(3));

    act(() => ref.current?.step(-1));
    expect(wrapper).toHaveAttribute("data-rotation", "0.000");

    act(() => {
      for (let index = 0; index < 10; index += 1) ref.current?.step(1);
    });
    expect(wrapper).toHaveAttribute("data-rotation", ROTATION_LIMIT.toFixed(3));

    act(() => {
      for (let index = 0; index < 12; index += 1) ref.current?.step(-1);
    });
    expect(wrapper).toHaveAttribute("data-rotation", (-ROTATION_LIMIT).toFixed(3));
  });

  it("maps a pointer drag to rotation at 0.004 per pixel, clamped", () => {
    installMatchMedia(false);
    const { wrapper } = renderViewer();
    expect(wrapper).not.toBeNull();

    fireEvent.pointerDown(wrapper!, { clientX: 0, pointerId: 1 });
    fireEvent.pointerMove(wrapper!, { clientX: 100, pointerId: 1 });
    expect(wrapper).toHaveAttribute("data-rotation", "0.400");
    fireEvent.pointerUp(wrapper!, { clientX: 100, pointerId: 1 });

    fireEvent.pointerDown(wrapper!, { clientX: 0, pointerId: 1 });
    fireEvent.pointerMove(wrapper!, { clientX: 1000, pointerId: 1 });
    expect(wrapper).toHaveAttribute("data-rotation", ROTATION_LIMIT.toFixed(3));
    fireEvent.pointerUp(wrapper!, { clientX: 1000, pointerId: 1 });
  });

  it("renders nothing and never observes under reduced motion", () => {
    installMatchMedia(true);
    const { wrapper } = renderViewer();

    expect(wrapper).toBeNull();
    expect(observers).toHaveLength(0);
    triggerIntersection();
    expect(canvasMock).not.toHaveBeenCalled();
  });

  it("renders nothing and never observes on lite devices", () => {
    installMatchMedia(false);
    // Two cores puts the device below the motion tier (lib/motion/device.ts).
    Object.defineProperty(navigator, "hardwareConcurrency", {
      configurable: true,
      value: 2,
    });

    try {
      const { wrapper } = renderViewer();

      expect(wrapper).toBeNull();
      expect(observers).toHaveLength(0);
      triggerIntersection();
      expect(canvasMock).not.toHaveBeenCalled();
    } finally {
      delete (navigator as { hardwareConcurrency?: number }).hardwareConcurrency;
    }
  });

  it("reports unsupported WebGL once and mounts no canvas host", () => {
    installMatchMedia(false);
    const onUnsupported = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    const { container } = renderViewer(undefined, onUnsupported);

    expect(onUnsupported).toHaveBeenCalledTimes(1);
    expect(container.querySelector("[data-canvas-host]")).toBeNull();
    expect(canvasMock).not.toHaveBeenCalled();
  });

  it("opts the canvas host into pointer events", () => {
    installMatchMedia(false);
    renderViewer();

    triggerIntersection();

    expect(canvasMock).toHaveBeenCalledTimes(1);
    expect(canvasMock.mock.calls[0][0].style).toEqual({
      pointerEvents: "auto",
    });
  });
});
