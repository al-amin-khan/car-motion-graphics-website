import Link from "next/link";

/** Every top-level route. Model detail pages are reached through /models. */
const SITEMAP = [
  { href: "/", label: "Home" },
  { href: "/models", label: "Models" },
  { href: "/marque", label: "Marque" },
  { href: "/reserve", label: "Reserve" },
] as const;

/**
 * Closing chrome: the sitemap, the legal line, and the oversized wordmark
 * running off the bottom edge of the page - weight through scale, not noise.
 */
export function Footer() {
  return (
    <footer className="mt-auto overflow-hidden border-t border-graphite/60 bg-ink">
      <div className="mx-auto max-w-[1600px] px-6 pt-16 md:px-12 md:pt-24">
        <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <p className="text-[0.6875rem] uppercase tracking-[0.4em] text-porcelain">
              VEYRA
            </p>
            <p className="mt-5 font-serif text-2xl italic leading-snug text-porcelain">
              Silence, in motion.
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist/70">
              Sitemap
            </p>
            <ul className="mt-5 grid grid-cols-2 gap-x-16 gap-y-3">
              {SITEMAP.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="text-sm text-mist transition-colors duration-[var(--dur-fast)] hover:text-porcelain"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* First-publication year, kept literal: Cache Components forbids
            reading the clock while prerendering. */}
        <p className="mt-16 border-t border-graphite/60 pt-6 text-[0.625rem] uppercase tracking-[0.2em] text-mist/60">
          © 2026 VEYRA Automotive. All rights reserved.
        </p>
      </div>

      <div aria-hidden="true" className="overflow-hidden px-6 md:px-12">
        <p className="-mb-[0.22em] text-center text-[clamp(4rem,21vw,17rem)] font-medium uppercase leading-none tracking-[0.16em] text-porcelain/[0.06]">
          VEYRA
        </p>
      </div>
    </footer>
  );
}
