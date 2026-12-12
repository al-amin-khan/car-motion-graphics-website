/**
 * Home placeholder. The cinematic beats (boot, arrival, manifesto, lineup,
 * aerodynamics, cabin, performance, light field, invitation) arrive in the
 * home-showpiece tasks; this keeps the route real in the meantime.
 */
export default function Home() {
  return (
    <section className="flex min-h-[70svh] flex-col items-center justify-center gap-8 px-6 py-24 text-center">
      <p className="text-[0.6875rem] uppercase tracking-[0.5em] text-mist">
        VEYRA
      </p>
      <h1 className="max-w-4xl text-[clamp(2.75rem,9vw,8rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain">
        Silence, in motion.
      </h1>
      <p className="max-w-sm font-serif text-xl italic leading-relaxed text-mist">
        A next-generation luxury electric marque.
      </p>
    </section>
  );
}
