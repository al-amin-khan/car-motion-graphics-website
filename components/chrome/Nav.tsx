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
    <header className="site-header sticky top-0 z-40 border-b border-porcelain/10 bg-obsidian/90 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="relative mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 md:px-12"
      >
        <Link
          href="/"
          aria-label="VEYRA"
          className="text-porcelain transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-expo)] hover:text-glow"
        >
          <Wordmark className="h-[18px] w-auto md:h-[22px]" />
        </Link>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={MENU_ID}
          onClick={() => setOpen((value) => !value)}
          className="flex h-11 items-center gap-3 text-[0.6875rem] uppercase tracking-[0.22em] text-porcelain md:hidden"
        >
          Menu
          <svg
            aria-hidden="true"
            viewBox="0 0 24 16"
            className="w-6"
            stroke="currentColor"
          >
            <path d={open ? "M5 1L19 15 M5 15L19 1" : "M0 5H24 M6 11H24"} />
          </svg>
        </button>

        <ul
          id={MENU_ID}
          className={[
            "absolute inset-x-0 top-full w-full flex-col gap-6 border-b border-graphite bg-obsidian px-6 py-8",
            "md:static md:w-auto md:flex-row md:items-center md:gap-10 md:border-0 md:bg-transparent md:p-0",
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
                className={`group inline-flex items-center gap-5 text-[0.6875rem] uppercase tracking-[0.22em] transition-colors duration-[var(--dur-base)] hover:text-glow ${link.href === "/reserve" ? "border border-champagne/55 px-5 py-3 text-glow hover:bg-champagne/10" : "text-porcelain"}`}
              >
                {link.label}
                {link.href === "/reserve" && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path d="M2 14 14 2M3 2h11v11" />
                  </svg>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
