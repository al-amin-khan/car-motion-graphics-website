import type { SVGProps } from "react";

interface WordmarkProps extends SVGProps<SVGSVGElement> {
  /**
   * Accessible name of the wordmark. When omitted the mark is decorative and
   * hidden from assistive technology - the surrounding link or heading must
   * then carry the name "VEYRA" itself.
   */
  label?: string;
}

/**
 * The VEYRA wordmark: hand-drawn monoline capitals, wide-tracked, in
 * `currentColor` so it inherits from its context. Geometry lives in one
 * coordinate system (cap height 56); scale it with a height utility.
 */
export function Wordmark({ label, className, ...props }: WordmarkProps) {
  return (
    <svg
      viewBox="-3 -3 346 62"
      fill="none"
      focusable="false"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      {...props}
    >
      <g stroke="currentColor" strokeWidth={5} strokeLinecap="square">
        {/* V */}
        <path d="M0 0 L20 56 L40 0" />
        {/* E */}
        <path d="M0 0 V56 M0 0 H32 M0 28 H24 M0 56 H32" />
        {/* Y */}
        <path d="M0 0 L20 28 L40 0 M20 28 V56" />
        {/* R */}
        <path d="M0 0 V56 M0 0 H24 C34 0 34 28 24 28 H0 M20 28 L38 56" />
        {/* A */}
        <path d="M0 56 L22 0 L44 56 M11 36 H33" />
      </g>
    </svg>
  );
}
