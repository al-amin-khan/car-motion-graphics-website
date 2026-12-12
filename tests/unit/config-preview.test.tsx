import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ConfigPreview } from "@/components/model/ConfigPreview";
import { SpecGrid } from "@/components/model/SpecGrid";
import type { CarModel } from "@/content/models/types";

/**
 * The two halves of the model page's lower anatomy:
 * - SpecGrid: the performance figures as a semantic description list.
 * - ConfigPreview: the static configurator seam - paint crossfade, trim
 *   selector driving the price, wheel list, and the reserved "gltf" mode.
 */

const model: CarModel = {
  slug: "testa",
  name: "Testa",
  segment: "gt",
  tagline: "A test car.",
  thesis: "One sentence about the car.",
  priceFrom: 100_000,
  hero: {
    src: "/media/models/testa/hero-16x9.jpg",
    alt: "The Testa in profile.",
    width: 1600,
    height: 900,
  },
  lineup: {
    src: "/media/models/testa/lineup-4x5.jpg",
    alt: "The Testa in portrait.",
    width: 1200,
    height: 1500,
  },
  gallery: [],
  keySpecs: [{ label: "Seats", value: "4" }],
  performanceSpecs: [
    { label: "Top speed", value: "218", unit: "mph" },
    { label: "Battery", value: "118", unit: "kWh" },
  ],
  colors: [
    {
      id: "obsidian-noir",
      name: "Obsidian Noir",
      hex: "#0b0c0e",
      heroVariant: {
        src: "/media/models/testa/colors/obsidian-noir-4x5.jpg",
        alt: "The Testa in Obsidian Noir.",
        width: 1200,
        height: 1500,
      },
    },
    {
      id: "champagne-mist",
      name: "Champagne Mist",
      hex: "#c8b48c",
      heroVariant: {
        src: "/media/models/testa/colors/champagne-mist-4x5.jpg",
        alt: "The Testa in Champagne Mist.",
        width: 1200,
        height: 1500,
      },
    },
  ],
  trims: [
    {
      id: "testa",
      name: "Testa",
      priceDelta: 0,
      highlights: ["Quad-motor all-wheel drive"],
    },
    {
      id: "testa-s",
      name: "Testa S",
      priceDelta: 25_000,
      highlights: ["Track-tuned aerodynamics"],
    },
  ],
  story: [],
  order: 1,
};

afterEach(cleanup);

describe("SpecGrid", () => {
  it("renders the performance specs as a semantic dl with tabular values", () => {
    const { container } = render(<SpecGrid model={model} />);

    const list = container.querySelector("dl");
    expect(list).not.toBeNull();

    for (const [label, value] of [
      ["Top speed", "218"],
      ["Battery", "118"],
    ] as const) {
      const term = within(list as HTMLElement).getByText(label);
      expect(term.tagName).toBe("DT");
      expect(within(list as HTMLElement).getByText(value)).toHaveClass(
        "tabular-nums",
      );
      expect(term.nextElementSibling?.tagName).toBe("DD");
    }
  });
});

describe("ConfigPreview", () => {
  it("updates the displayed price when the second trim is selected", () => {
    const { container } = render(
      <ConfigPreview model={model} mode="static" />,
    );

    const price = container.querySelector("[data-config-price]");
    expect(price).toHaveTextContent("$100,000");

    fireEvent.click(screen.getByRole("radio", { name: /Testa S/ }));

    // priceFrom + trim.priceDelta, formatted as USD.
    expect(price).toHaveTextContent("$125,000");
  });

  it("keeps aria-pressed on exactly the selected paint", () => {
    render(<ConfigPreview model={model} mode="static" />);

    const noir = screen.getByRole("button", { name: "Obsidian Noir" });
    const mist = screen.getByRole("button", { name: "Champagne Mist" });
    expect(noir).toHaveAttribute("aria-pressed", "true");
    expect(mist).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(mist);

    expect(mist).toHaveAttribute("aria-pressed", "true");
    expect(noir).toHaveAttribute("aria-pressed", "false");
  });

  it('renders no canvas in mode="static"', () => {
    const { container } = render(
      <ConfigPreview model={model} mode="static" />,
    );

    expect(container.querySelector("canvas")).toBeNull();
  });

  it('renders no 3D canvas in the reserved "gltf" mode either', () => {
    const { container } = render(<ConfigPreview model={model} mode="gltf" />);

    expect(container.querySelector("canvas")).toBeNull();
  });

  it("keeps the plate and its alt copy when a colour variant fails to load", () => {
    const { container } = render(
      <ConfigPreview model={model} mode="static" />,
    );

    fireEvent.error(screen.getByAltText("The Testa in Obsidian Noir."));

    const stage = container.querySelector("[data-config-stage]");
    expect(stage).toHaveStyle({ aspectRatio: "1200 / 1500" });
    expect(container.querySelector("[data-config-fallback]")).toHaveTextContent(
      "The Testa in Obsidian Noir.",
    );
  });

  it("lists the wheel options and reflects the selection", () => {
    render(<ConfigPreview model={model} mode="static" />);

    const turbine = screen.getByRole("radio", { name: /Turbine/ });
    const aero = screen.getByRole("radio", { name: /Aero/ });
    expect(screen.getByRole("radio", { name: /Blade/ })).toBeInTheDocument();
    expect(turbine).toBeChecked();

    fireEvent.click(aero);

    expect(aero).toBeChecked();
    expect(turbine).not.toBeChecked();
  });
});
