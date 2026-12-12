export interface StatProps {
  value: string;
  label: string;
  unit?: string;
  className?: string;
}

/**
 * A single big number with its unit and caption - the performance beats.
 * Tabular figures keep the value from shifting as it counts.
 */
export function Stat({ value, label, unit, className }: StatProps) {
  return (
    <div
      className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}
    >
      <p className="flex items-baseline gap-1.5">
        <span className="text-4xl font-light tracking-tight tabular-nums text-porcelain sm:text-5xl">
          {value}
        </span>
        {unit ? (
          <span className="text-xs uppercase tracking-[0.2em] text-champagne">
            {unit}
          </span>
        ) : null}
      </p>
      <p className="text-[0.6875rem] uppercase tracking-[0.25em] text-mist">
        {label}
      </p>
    </div>
  );
}
