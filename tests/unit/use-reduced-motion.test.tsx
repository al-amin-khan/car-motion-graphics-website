import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReducedMotionProvider } from "@/components/motion/ReducedMotionProvider";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function Probe() {
  const reducedMotion = useReducedMotion();
  return <span data-testid="probe">{reducedMotion ? "reduced" : "full"}</span>;
}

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

describe("useReducedMotion", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("returns true when the user prefers reduced motion", () => {
    installMatchMedia(true);
    render(
      <ReducedMotionProvider>
        <Probe />
      </ReducedMotionProvider>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent("reduced");
    expect(window.matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
  });

  it("returns false when the user does not prefer reduced motion", () => {
    installMatchMedia(false);
    render(
      <ReducedMotionProvider>
        <Probe />
      </ReducedMotionProvider>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent("full");
  });

  it("reacts to a change in the media query", () => {
    const media = installMatchMedia(false);
    render(
      <ReducedMotionProvider>
        <Probe />
      </ReducedMotionProvider>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent("full");

    media.setMatches(true);

    expect(screen.getByTestId("probe")).toHaveTextContent("reduced");
  });

  it("falls back to the media query when there is no provider", () => {
    installMatchMedia(true);
    render(<Probe />);
    expect(screen.getByTestId("probe")).toHaveTextContent("reduced");
  });
});
