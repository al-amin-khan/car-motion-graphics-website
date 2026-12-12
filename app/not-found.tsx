import Link from "next/link";

/**
 * The cinematic 404: a dark field, one line of light, one sentence.
 * Rendered inside the root layout, so it sits between Nav and Footer.
 */
export default function NotFound() {
  return (
    <section className="flex min-h-[70svh] flex-col items-center justify-center gap-10 px-6 py-24 text-center">
      <p className="text-[0.6875rem] uppercase tracking-[0.4em] text-mist">
        404 - Not found
      </p>

      <h1 className="text-[clamp(2.25rem,6vw,4.5rem)] font-light leading-tight tracking-tight text-porcelain">
        The road ends here.
      </h1>

      <div
        aria-hidden="true"
        className="h-px w-full max-w-xl bg-gradient-to-r from-transparent via-champagne/80 to-transparent"
      />

      <Link
        href="/"
        className="border-b border-champagne/40 pb-1 text-[0.6875rem] uppercase tracking-[0.3em] text-champagne transition-colors duration-[var(--dur-fast)] hover:border-champagne hover:text-glow"
      >
        Return home
      </Link>
    </section>
  );
}
