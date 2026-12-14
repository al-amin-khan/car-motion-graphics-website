"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FocusEvent } from "react";
import { HandoffView } from "@/components/motion/CarHandoff";
import { ScrollRail } from "@/components/motion/ScrollRail";
import { seekScroll } from "@/components/motion/SmoothScroll";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel, ImageRef } from "@/content/models";
import { useDeviceLite } from "@/lib/motion/device";
import { ScrollTrigger, gsap, registerGsap } from "@/lib/motion/gsap";
import {
  REDUCED_MOTION_QUERY,
  useReducedMotion,
} from "@/lib/motion/useReducedMotion";

const SEGMENT_LABEL: Record<CarModel["segment"], string> = {
  hypercar: "Hypercar",
  sedan: "Sedan",
  suv: "SUV",
  gt: "Grand Tourer",
};

/** Shared panel height in motion mode: tall enough to feel cinematic, short
 * enough that the header, track and progress rule share one viewport (the
 * minimum stays under a short laptop viewport). */
const PANEL_HEIGHT = "h-[min(68svh,680px,110vw,calc(100svh_-_150px))]";

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-x-1 motion-reduce:transition-none"
    >
      <path
        d="M4 12h15m-5-5 5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * Keep the whole car on tall displays. Extend the backdrop above and
 * below the portrait instead of cropping the nose or tail.
 */
function PanelMedia({ image, slug }: { image: ImageRef; slug: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      data-lineup-media=""
      className="absolute inset-0 overflow-hidden bg-[#0b0b0d]"
    >
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_85%,rgba(200,180,140,0.16),transparent_70%)]" />
        <div className="absolute inset-x-[14%] bottom-[34%] h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent" />
      </div>

      {failed ? (
        <p className="absolute inset-x-5 top-16 text-[0.625rem] leading-relaxed tracking-[0.08em] text-mist/80 md:inset-x-6">
          {image.alt}
        </p>
      ) : (
        <div className="absolute left-0 top-1/2 aspect-[4/5] w-full -translate-y-1/2 [mask-image:linear-gradient(transparent,black_16%,black_80%,transparent)]">
          <HandoffView name={`car-${slug}`}>
            <Image
              data-handoff-source={slug}
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 768px) 84vw, 540px"
              className="object-cover transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              onError={() => setFailed(true)}
            />
          </HandoffView>
        </div>
      )}

      {/* Legibility scrim, then the hover light sweep. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-obsidian via-transparent via-45% to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-full w-full -skew-x-12 bg-gradient-to-r from-transparent via-glow/15 to-transparent transition-transform duration-[var(--dur-cinematic)] ease-[var(--ease-out-expo)] group-hover:translate-x-[300%] motion-reduce:hidden"
      />
    </div>
  );
}

/**
 * The Lineup - beat 4 of the home choreography.
 *
 * A pinned horizontal track: one panel per model (index, name, segment, one
 * stat), each a link to its model page. The pin's scroll distance and the
 * track's translateX come from the measured panel widths, never a hardcoded
 * number, so the section stays correct at any viewport.
 *
 * Horizontal travel and the range input use the same pin distance.
 *
 * Reduced motion: no pin, no track translation - the panels stack vertically,
 * all visible, and the section flows like ordinary content.
 */
export function Lineup({ models }: { models: readonly CarModel[] }) {
  registerGsap();

  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  // The hook is false during SSR and hydration by design. Read the media
  // query directly too, so a reduced-motion visitor never sees the pinned
  // layout (or a pin being torn down) on the first client render.
  const staticReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches);

  useGSAP(
    () => {
      if (staticReduced) {
        // A pin torn down when the preference flips can leave the track's
        // inline transform behind; reduced motion must be plain flow.
        if (track.current) gsap.set(track.current, { clearProps: "transform" });
        return;
      }

      const trackEl = track.current;
      const viewportEl = viewport.current;
      if (!trackEl || !viewportEl) return;

      // The horizontal overflow is the entire pin distance: one pixel of
      // scroll moves the track one pixel, so the mapping feels physical.
      const distance = () =>
        Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      pin.current = timeline.scrollTrigger ?? null;

      timeline.to(trackEl, { x: () => -distance(), ease: "none" }, 0);
      if (!lite) {
        // Open in reading order while the stage is still entering vertically.
        // The pinned horizontal motion then has the entire frame to itself.
        gsap.fromTo(
          "[data-lineup-media]",
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section.current,
              start: "top 82%",
              end: "top 8%",
              scrub: 0.2,
            },
          },
        );
      }
      timeline.fromTo(
        "[data-scroll-rail]",
        { value: 0 },
        { value: 100, ease: "none" },
        0,
      );

      // Panel widths depend on the webfonts: remeasure once they settle.
      if (document.fonts.status === "loading") {
        document.fonts.ready.then(() => {
          if (trackEl.isConnected) ScrollTrigger.refresh();
        });
      }

      return () => {
        pin.current = null;
      };
    },
    {
      scope: section,
      dependencies: [staticReduced, lite],
      revertOnUpdate: true,
    },
  );

  /**
   * Tabbing to a panel far down the track scrolls the pin to it, so keyboard
   * focus is never left off-screen. Card offsets are layout values (transforms
   * do not affect them), so the target is stable whatever the track's current
   * translate is.
   */
  function revealPanel(event: FocusEvent<HTMLAnchorElement>) {
    const trigger = pin.current;
    const trackEl = track.current;
    const viewportEl = viewport.current;
    const card = event.currentTarget.closest<HTMLElement>("[data-lineup-card]");
    if (staticReduced || !trigger || !trackEl || !viewportEl || !card) return;

    const maxX = Math.max(1, trackEl.scrollWidth - viewportEl.clientWidth);
    // offsetLeft is measured from the positioned <section>, not the centred,
    // padded viewport, so it is hundreds of pixels off on wide screens.
    const cardRect = card.getBoundingClientRect();
    const viewportRect = viewportEl.getBoundingClientRect();
    const cardLeft = cardRect.left - viewportRect.left;
    const centered = cardLeft - (viewportEl.clientWidth - cardRect.width) / 2;
    const ratio = Math.min(1, Math.max(0, centered / maxX));

    seekScroll(trigger.start + ratio * (trigger.end - trigger.start));
  }

  return (
    <section
      ref={section}
      data-lineup=""
      className="relative border-t border-graphite/40 bg-ink"
    >
      <h2 className="sr-only">The Lineup</h2>

      <div
        className={
          staticReduced
            ? "py-20 md:py-28"
              : "flex h-svh flex-col justify-between pb-6 pt-24 [@media(max-height:560px)]:pb-0 [@media(max-height:560px)]:pt-21"
        }
      >
        <header className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-8 px-6 md:px-12">
          <SectionLabel index="03">The Lineup</SectionLabel>
          <p className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
            {String(models.length).padStart(2, "0")} Models
          </p>
        </header>

        <div
          ref={viewport}
          className={
            staticReduced
              ? "mx-auto mt-14 w-full max-w-[1600px] px-6 md:mt-16 md:px-12"
              : // `clip`, not `hidden`: a hidden overflow box is still
                // programmatically scrollable, and the browser's native focus
                // scrolling would shift the track out from under the pin math.
                "mx-auto w-[min(100%,228svh,1920px)] overflow-clip"
          }
        >
          <ul
            ref={track}
            data-lineup-track=""
            className={
              staticReduced
                ? "flex flex-col items-stretch gap-10"
                : "flex w-max items-stretch gap-6 px-6 md:gap-10 md:px-12"
            }
          >
            {models.map((model, index) => {
              const stat = model.keySpecs[0];

              return (
                <li
                  key={model.slug}
                  data-lineup-card=""
                  className={[
                    "group relative overflow-hidden border border-graphite/60 bg-ink",
                    "transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] hover:border-champagne/40",
                    "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-champagne",
                    staticReduced
                      ? "w-full max-w-xl"
                      : `${PANEL_HEIGHT} w-[min(84vw,60svh,540px)] min-w-[260px] shrink-0`,
                  ].join(" ")}
                >
                  <div
                    className={[
                      "relative flex flex-col justify-end",
                      staticReduced ? "aspect-[4/5] w-full" : "h-full w-full",
                    ].join(" ")}
                  >
                    <PanelMedia image={model.lineup} slug={model.slug} />

                    <span
                      aria-hidden="true"
                      className="absolute left-5 top-5 z-10 text-[0.6875rem] uppercase tracking-[0.3em] tabular-nums text-champagne md:left-6 md:top-6"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute right-6 top-5 z-10 -rotate-45 text-glow"
                    >
                      <Arrow />
                    </span>

                    <div className="z-10 p-5 md:p-6 [@media(max-height:480px)]:py-2">
                      <p className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
                        {SEGMENT_LABEL[model.segment]}
                      </p>
                      <h3 className="mt-2 text-3xl font-light tracking-tight text-porcelain md:text-4xl">
                        {/* The heading is the link; its ::after stretches the
                            hit area over the whole panel. The accessible name
                            stays short and matches the visible label, and the
                            supporting copy outside the link never pollutes it. */}
                        <Link
                          href={`/models/${model.slug}`}
                          data-lineup-panel=""
                          data-handoff={model.slug}
                          aria-label={`${model.name}, ${SEGMENT_LABEL[model.segment]}`}
                          onFocus={revealPanel}
                          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                        >
                          {model.name}
                        </Link>
                      </h3>
                      {stat ? (
                        <p className="mt-3 flex items-baseline gap-2 text-sm text-mist [@media(max-height:480px)]:sr-only">
                          <span className="tabular-nums text-champagne">
                            {stat.value}
                            {stat.unit ? ` ${stat.unit}` : ""}
                          </span>
                          <span>{stat.label}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}

            {staticReduced ? (
              <li className="pt-2">
                <Link
                  href="/models"
                  className="group inline-flex items-center gap-4 border-b border-champagne/40 pb-2 text-sm uppercase tracking-[0.3em] text-porcelain transition-colors duration-[var(--dur-fast)] hover:text-glow"
                >
                  View all models
                  <Arrow />
                </Link>
              </li>
            ) : (
              <li className={`${PANEL_HEIGHT} w-[min(60vw,280px)] shrink-0`}>
                <Link
                  href="/models"
                  className="group flex h-full w-full flex-col items-start justify-between border border-graphite/60 bg-obsidian p-5 transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] hover:border-champagne/40 md:p-6"
                >
                  <span className="text-[0.6875rem] uppercase tracking-[0.3em] text-champagne">
                    The lineup
                  </span>
                  <span className="flex w-full items-end justify-between gap-6">
                    <span className="text-2xl font-light leading-tight tracking-tight text-porcelain md:text-3xl">
                      View all
                      <br />
                      models
                    </span>
                    <Arrow />
                  </span>
                </Link>
              </li>
            )}
          </ul>
        </div>

        {staticReduced ? null : (
          <div className="mx-auto w-full max-w-[1600px] px-6 md:px-12">
            <ScrollRail pin={pin} label="Browse the model lineup" />
          </div>
        )}
      </div>
    </section>
  );
}
