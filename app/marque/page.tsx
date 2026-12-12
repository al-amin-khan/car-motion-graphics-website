import type { Metadata } from "next";
import Link from "next/link";
import { MaskText } from "@/components/motion/MaskText";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Marque",
  description:
    "The VEYRA marque: a luxury electric car company built on restraint, silence and one held light.",
  path: "/marque",
});

/**
 * The three principles that decide almost everything VEYRA builds. Each one
 * pairs a statement with the line it reduces to.
 */
const PRINCIPLES = [
  {
    kicker: "Mass",
    title: "Weight, removed.",
    body: "Mass is honest. Heaviness is a decision. The battery sits low, the glass draws thin, the controls land where the hand already is. What is left should feel inevitable.",
    quote: ["Speed is easy.", "Composure is the work."],
  },
  {
    kicker: "Quiet",
    title: "Silence is material.",
    body: "Quiet is built, not left over: sealed surfaces, acoustic glass, a drivetrain tuned to a single note. The cabin is the instrument. The road is only the score.",
    quote: ["Noise is a design flaw."],
  },
  {
    kicker: "Light",
    title: "One light, held.",
    body: "Champagne appears once - a rule, a rim, a number. Restraint is how a detail keeps its meaning. The car stays dark so the light can be exact.",
    quote: ["One accent, used once."],
  },
] as const;

const IN_PRACTICE = [
  { label: "Models", value: "04" },
  { label: "Design language", value: "01" },
  { label: "Tailpipe emissions", value: "00" },
] as const;

/**
 * The Marque page (spec §10): the brand story and the design philosophy.
 * A server component of long-form editorial copy; the only client islands are
 * the `MaskText` line reveals, which keep the page static under reduced
 * motion. Generous space, serif italic pull quotes, one accent.
 */
export default function MarquePage() {
  return (
    <article data-marque-page="">
      <section
        data-marque-intro=""
        className="relative border-b border-graphite/40"
      >
        <div className="mx-auto w-full max-w-[1600px] px-6 pb-[clamp(4rem,10vh,8rem)] pt-[clamp(4rem,12vh,9rem)] md:px-12">
          <SectionLabel index="01">The Marque</SectionLabel>

          <MaskText
            as="h1"
            lines={["A marque", "of subtraction."]}
            className="mt-10 max-w-5xl text-[clamp(2.25rem,7vw,7.5rem)] font-light leading-[0.92] tracking-[-0.02em] text-porcelain md:mt-14"
          />

          <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12">
            <p className="max-w-md font-serif text-2xl italic leading-snug text-porcelain md:col-span-6 md:col-start-7 md:text-3xl">
              Four cars, one idea: remove everything that does not carry
              weight.
            </p>
          </div>
        </div>
      </section>

      <section
        data-marque-origin=""
        className="border-b border-graphite/40"
      >
        <div className="mx-auto grid w-full max-w-[1600px] gap-10 px-6 py-[clamp(4rem,12vh,8rem)] md:grid-cols-12 md:px-12">
          <div className="md:col-span-3">
            <SectionLabel index="02">Origin</SectionLabel>
          </div>

          <div className="md:col-span-7 md:col-start-5">
            <p className="text-lg leading-relaxed text-porcelain md:text-xl">
              VEYRA is a luxury electric marque built around one conviction: a
              car can be fast and still be quiet. Not quiet as in slow. Quiet
              as in resolved.
            </p>
            <p className="mt-6 text-base leading-relaxed text-mist">
              The name is invented. The idea is old - the finest machines hide
              their effort. We began with four cars and a single design
              language, and we intend to keep that language longer than the
              cars.
            </p>

            <MaskText
              as="blockquote"
              trigger="scroll"
              lines={[
                "Silence is not the absence of power.",
                "It is power, finished.",
              ]}
              className="mt-12 border-l border-champagne/40 pl-6 font-serif text-2xl italic leading-snug text-porcelain md:mt-16 md:text-3xl"
            />
          </div>
        </div>
      </section>

      <section
        data-marque-philosophy=""
        className="border-b border-graphite/40"
      >
        <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(4rem,12vh,8rem)] md:px-12">
          <SectionLabel index="03">The Philosophy</SectionLabel>

          <h2 className="mt-8 max-w-3xl text-[clamp(2rem,4.5vw,4rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain">
            A discipline, not a{" "}
            <em className="font-serif italic">style.</em>
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-mist">
            Three principles decide almost everything we build. They are old,
            and they do not expire.
          </p>

          <ol className="mt-16 flex flex-col">
            {PRINCIPLES.map((principle, index) => (
              <li
                key={principle.title}
                data-marque-principle={index + 1}
                className="grid gap-8 border-t border-graphite/60 py-12 md:grid-cols-12 md:gap-10 md:py-16"
              >
                <div className="md:col-span-3">
                  <p className="flex items-center gap-4 text-[0.625rem] uppercase tracking-[0.3em] text-mist">
                    <span className="tabular-nums text-champagne">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px w-6 bg-champagne/40"
                    />
                    {principle.kicker}
                  </p>
                </div>

                <div className="md:col-span-6 md:col-start-5">
                  <h3 className="text-[clamp(1.75rem,3vw,2.75rem)] font-light leading-tight tracking-[-0.01em] text-porcelain">
                    {principle.title}
                  </h3>
                  <p className="mt-5 max-w-lg text-base leading-relaxed text-mist">
                    {principle.body}
                  </p>

                  <MaskText
                    as="p"
                    trigger="scroll"
                    lines={principle.quote}
                    className="mt-8 font-serif text-xl italic leading-snug text-champagne md:text-2xl"
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section data-marque-practice="" className="border-b border-graphite/40">
        <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(4rem,12vh,8rem)] md:px-12">
          <SectionLabel index="04">In Practice</SectionLabel>

          <dl className="mt-12 grid grid-cols-1 gap-px bg-graphite/40 sm:grid-cols-3">
            {IN_PRACTICE.map((fact) => (
              <div key={fact.label} className="bg-obsidian px-6 py-10">
                <dt className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
                  {fact.label}
                </dt>
                <dd className="mt-4 text-5xl font-light tabular-nums text-porcelain">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section data-marque-invitation="">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-6 py-[clamp(5rem,16vh,10rem)] md:flex-row md:items-end md:justify-between md:px-12">
          <MaskText
            as="h2"
            trigger="scroll"
            lines={["The collection", "is open."]}
            className="font-serif text-[clamp(2.5rem,7vw,6.5rem)] italic leading-[0.92] tracking-[-0.01em] text-porcelain"
          />

          <div className="flex flex-col items-start gap-5 md:items-end">
            <Button asChild variant="solid">
              <Link href="/reserve">Reserve yours</Link>
            </Button>
            <Link
              href="/models"
              className="text-[0.625rem] uppercase tracking-[0.3em] text-mist transition-colors duration-[var(--dur-fast)] hover:text-porcelain"
            >
              See the lineup
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
