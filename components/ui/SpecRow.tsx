import type { Spec } from "@/content/models/types";

export interface SpecRowProps {
  spec: Spec;
  className?: string;
}

/**
 * One labelled specification line: quiet label left, tabular value right,
 * unit in champagne, closed by a graphite hairline.
 */
export function SpecRow({ spec, className }: SpecRowProps) {
  return (
    <dl
      className={[
        "flex items-baseline justify-between gap-6 border-b border-graphite py-4",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <dt className="text-[0.6875rem] uppercase tracking-[0.25em] text-mist">
        {spec.label}
      </dt>
      <dd className="text-right text-sm text-porcelain">
        <span className="tabular-nums">{spec.value}</span>
        {spec.unit ? (
          <span className="ml-1.5 text-[0.6875rem] uppercase tracking-[0.2em] text-champagne">
            {spec.unit}
          </span>
        ) : null}
      </dd>
    </dl>
  );
}
