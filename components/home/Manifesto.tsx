import { MaskText } from "@/components/motion/MaskText";
import { SectionLabel } from "@/components/ui/SectionLabel";

/**
 * The Manifesto - beat 3 of the home choreography: full-bleed type beats,
 * alternating sans and serif italic, revealed word by word and scrubbed to
 * the scroll position (MaskText's scroll mode).
 *
 * No pin here: the statements reveal as they pass through the viewport, so
 * there is no dead scroll space and the reduced-motion path is simply the
 * final, fully readable text.
 */
export function Manifesto() {
  return (
    <section
      data-manifesto=""
      className="relative overflow-hidden border-t border-graphite/40 bg-obsidian"
    >
      <h2 className="sr-only">Manifesto</h2>

      <div className="w-full px-6 py-[18vh] md:px-12 md:py-[22vh]">
        <SectionLabel index="02">Manifesto</SectionLabel>

        <div className="mt-[14vh] md:mt-[18vh]">
          <MaskText
            as="p"
            trigger="scroll"
            split="word"
            lines={["Weight,", "removed."]}
            className="text-[clamp(3.25rem,12vw,12rem)] font-light leading-[0.9] tracking-[-0.03em] text-porcelain"
          />
        </div>

        <div className="mt-[18vh] flex justify-end md:mt-[26vh]">
          <MaskText
            as="p"
            trigger="scroll"
            split="word"
            lines={["Noise,", "is a design flaw."]}
            className="text-right font-serif text-[clamp(2.75rem,10vw,10rem)] italic leading-[0.92] tracking-[-0.01em] text-porcelain"
          />
        </div>
      </div>
    </section>
  );
}
