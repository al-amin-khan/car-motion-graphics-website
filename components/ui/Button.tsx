import {
  cloneElement,
  isValidElement,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";

export type ButtonVariant = "solid" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The champagne call to action (`solid`) or a quiet outline (`ghost`). */
  variant?: ButtonVariant;
  /**
   * Render the single child element (for example a `next/link` anchor) with the
   * button's styles instead of rendering a `<button>`.
   */
  asChild?: boolean;
  children?: ReactNode;
}

/*
 * Sharp corners, wide tracking, one accent: the button is a plaque, not a pill.
 */
const base =
  "inline-flex items-center justify-center gap-3 px-7 py-4 text-[0.6875rem] font-medium uppercase tracking-[0.25em] transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-40";

const variants: Record<ButtonVariant, string> = {
  solid: "bg-champagne text-obsidian hover:bg-glow",
  ghost:
    "border border-graphite text-porcelain hover:border-champagne hover:text-glow",
};

function classesFor(variant: ButtonVariant, className?: string): string {
  return [base, variants[variant], className].filter(Boolean).join(" ");
}

export function Button({
  variant = "solid",
  asChild = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  if (asChild) {
    if (!isValidElement(children)) {
      throw new Error("Button asChild expects exactly one child element");
    }
    const child = children as ReactElement<{ className?: string }>;
    return cloneElement(child as ReactElement<Record<string, unknown>>, {
      ...rest,
      className: classesFor(
        variant,
        [className, child.props.className].filter(Boolean).join(" "),
      ),
    });
  }

  return (
    <button type="button" className={classesFor(variant, className)} {...rest}>
      {children}
    </button>
  );
}
