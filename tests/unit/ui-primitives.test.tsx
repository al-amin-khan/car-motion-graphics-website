import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Link from "next/link";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ColorOption, Spec } from "@/content/models/types";
import { Button } from "@/components/ui/Button";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SpecRow } from "@/components/ui/SpecRow";
import { Stat } from "@/components/ui/Stat";

const obsidian: ColorOption = {
  id: "obsidian",
  name: "Obsidian",
  hex: "#0a0b0d",
  heroVariant: {
    src: "/media/models/aeon/aeon-obsidian.jpg",
    alt: "Aeon in Obsidian",
    width: 1600,
    height: 900,
  },
};

const topSpeed: Spec = { label: "Top speed", value: "320", unit: "km/h" };

afterEach(cleanup);

describe("Button", () => {
  it("renders an accessible name in the solid variant", () => {
    render(<Button variant="solid">Reserve</Button>);

    const button = screen.getByRole("button", { name: "Reserve" });
    expect(button).toHaveClass("bg-champagne");
  });

  it("renders an accessible name in the ghost variant", () => {
    render(<Button variant="ghost">View all models</Button>);

    const button = screen.getByRole("button", { name: "View all models" });
    expect(button).toHaveClass("border-graphite");
    expect(button).not.toHaveClass("bg-champagne");
  });

  it("defaults to the solid variant", () => {
    render(<Button>Reserve</Button>);

    expect(screen.getByRole("button", { name: "Reserve" })).toHaveClass(
      "bg-champagne",
    );
  });

  it("renders its child element when asChild is set", () => {
    render(
      <Button asChild>
        <Link href="/models">All models</Link>
      </Button>,
    );

    const link = screen.getByRole("link", { name: "All models" });
    expect(link).toHaveAttribute("href", "/models");
    expect(link).toHaveClass("bg-champagne");
  });
});

describe("SectionLabel", () => {
  it("renders the index in the accent colour and the label text", () => {
    render(<SectionLabel index="01">The Lineup</SectionLabel>);

    expect(screen.getByText("01")).toHaveClass("text-champagne");
    expect(screen.getByText("The Lineup")).toBeInTheDocument();
  });
});

describe("Stat", () => {
  it("renders the value with tabular figures, the unit in the accent colour and the label", () => {
    render(<Stat value="2.8" unit="s" label="0-100 km/h" />);

    expect(screen.getByText("2.8")).toHaveClass("tabular-nums");
    expect(screen.getByText("s")).toHaveClass("text-champagne");
    expect(screen.getByText("0-100 km/h")).toBeInTheDocument();
  });

  it("renders without a unit", () => {
    render(<Stat value="620" label="Range" />);

    expect(screen.getByText("620")).toBeInTheDocument();
    expect(screen.getByText("Range")).toBeInTheDocument();
  });
});

describe("SpecRow", () => {
  it("renders the spec label, value and unit", () => {
    render(<SpecRow spec={topSpeed} />);

    expect(screen.getByText("Top speed")).toBeInTheDocument();
    expect(screen.getByText("320")).toBeInTheDocument();
    expect(screen.getByText("km/h")).toHaveClass("text-champagne");
  });
});

describe("ColorSwatch", () => {
  it("is a button named after the colour with aria-pressed reflecting selection", () => {
    render(<ColorSwatch color={obsidian} selected onSelect={() => {}} />);

    const swatch = screen.getByRole("button", { name: "Obsidian" });
    expect(swatch).toHaveAttribute("aria-pressed", "true");
  });

  it("reflects the unselected state", () => {
    render(<ColorSwatch color={obsidian} selected={false} onSelect={() => {}} />);

    expect(
      screen.getByRole("button", { name: "Obsidian" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("calls onSelect with the colour on click", () => {
    const onSelect = vi.fn();
    render(
      <ColorSwatch color={obsidian} selected={false} onSelect={onSelect} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Obsidian" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(obsidian);
  });

  it("calls onSelect on Enter", () => {
    const onSelect = vi.fn();
    render(
      <ColorSwatch color={obsidian} selected={false} onSelect={onSelect} />,
    );

    fireEvent.keyDown(screen.getByRole("button", { name: "Obsidian" }), {
      key: "Enter",
    });

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("calls onSelect on Space", () => {
    const onSelect = vi.fn();
    render(
      <ColorSwatch color={obsidian} selected={false} onSelect={onSelect} />,
    );

    fireEvent.keyDown(screen.getByRole("button", { name: "Obsidian" }), {
      key: " ",
    });

    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
