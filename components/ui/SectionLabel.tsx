import type { ReactNode } from "react";

export interface SectionLabelProps {
  /** Zero-padded section number, e.g. "01". Rendered in champagne. */
  index: string;
  children: ReactNode;
  className?: string;
}

/**
 * The small kicker that opens a section: accent index, hairline rule, label.
 * Champagne appears here and almost nowhere else - one accent, used sparingly.
 */
export function SectionLabel({
  index,
  children,
  className,
}: SectionLabelProps) {
  return (
    <p
      className={[
        "flex items-center gap-4 text-[0.6875rem] uppercase tracking-[0.3em]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="tabular-nums text-champagne">{index}</span>
      <span aria-hidden="true" className="h-px w-10 bg-champagne/40" />
      <span className="text-mist">{children}</span>
    </p>
  );
}
