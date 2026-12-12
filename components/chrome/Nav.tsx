"use client";

import Link from "next/link";
import { useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";

/**
 * The primary routes. They are the site's fixed spine - the pages themselves
 * arrive later in the build, the links do not wait for them.
 */
const PRIMARY_LINKS = [
  { href: "/models", label: "Models" },
  { href: "/marque", label: "Marque" },
  { href: "/reserve", label: "Reserve" },
] as const;

const MENU_ID = "primary-menu";

/**
 * Site-wide navigation: the wordmark home link, the three primary routes,
 * and a mobile disclosure. The disclosure is a plain button + list
 * (`aria-expanded` / `aria-controls`), not a modal - one tab stop, no focus
 * trap, Escape-free by design.
 *
 * The wordmark is the drawn SVG mark; the link carries the accessible
 * name "VEYRA" itself, so the mark stays decorative.
 */
export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-graphite/60 bg-obsidian/80 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 py-5 md:px-12"
      >
        <Link
          href="/"
          aria-label="VEYRA"
          className="text-porcelain transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-expo)] hover:text-glow"
        >
          <Wordmark className="h-4 w-auto" />
        </Link>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={MENU_ID}
          onClick={() => setOpen((value) => !value)}
          className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist transition-colors duration-[var(--dur-fast)] hover:text-porcelain md:hidden"
        >
          Menu
        </button>

        <ul
          id={MENU_ID}
          className={[
            "w-full flex-col gap-4 border-t border-graphite/40 pt-4",
            "md:w-auto md:flex-row md:items-center md:gap-10 md:border-0 md:pt-0",
            // Class-based hiding, not the `hidden` attribute: Tailwind v4
            // preflight forces `[hidden] { display: none !important }`, which
            // would also hide the links at desktop widths.
            open ? "flex" : "hidden md:flex",
          ].join(" ")}
        >
          {PRIMARY_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-expo)] hover:text-porcelain"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
