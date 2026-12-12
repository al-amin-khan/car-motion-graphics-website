"use client";

import type { KeyboardEvent } from "react";
import type { ColorOption } from "@/content/models/types";

export interface ColorSwatchProps {
  color: ColorOption;
  selected: boolean;
  onSelect: (color: ColorOption) => void;
  className?: string;
}

/**
 * A real button for choosing a paint colour: `aria-pressed` carries the
 * selection, the accessible name is the colour name, and Enter/Space are
 * handled explicitly so activation works identically in every environment.
 */
export function ColorSwatch({
  color,
  selected,
  onSelect,
  className,
}: ColorSwatchProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    // Prevent the native activation that would otherwise fire a second
    // callback as a click, then activate once by hand.
    event.preventDefault();
    if (!event.repeat) onSelect(color);
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={color.name}
      title={color.name}
      onClick={() => onSelect(color)}
      onKeyDown={handleKeyDown}
      className={[
        "flex size-10 items-center justify-center rounded-full border transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)]",
        selected
          ? "border-champagne"
          : "border-transparent hover:border-graphite",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        aria-hidden="true"
        className="size-6 rounded-full border border-white/10"
        style={{ backgroundColor: color.hex }}
      />
    </button>
  );
}
