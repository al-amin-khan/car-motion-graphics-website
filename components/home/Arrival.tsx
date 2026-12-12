"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { HandoffView } from "@/components/motion/CarHandoff";
import { seekScroll } from "@/components/motion/SmoothScroll";
import { LightSweep } from "@/components/webgl/LightSweep";
import type { CarModel } from "@/content/models";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";
import styles from "./Arrival.module.css";

const SEGMENT_LABEL = {
  hypercar: "Hypercar",
  sedan: "Sedan",
  suv: "SUV",
  gt: "Grand Tourer",
};

// The upper contour of each 1600 × 900 master, from left to right. Only
// the lettering is clipped. The photograph itself stays on a single plane.
const SKY: Record<string, string> = {
  aeon: "M0 0H1600V450L1495 391Q1390 350 1280 345C1080 262 944 245 770 263Q604 278 433 385L300 380L0 450Z",
  lucent: "M0 0H1600V430L1400 376Q1200 228 862 254Q676 254 510 379L0 425Z",
  meridian:
    "M0 0H1600V400L1410 337L1350 254Q1200 205 986 193L920 201Q693 194 617 251L472 342L0 365Z",
  vesper: "M0 0H1600V420L1320 342Q1114 224 825 260Q647 266 537 365L0 407Z",
};

function Arrow({ reverse = false }: { reverse?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      fill="none"
      stroke="currentColor"
      className={reverse ? "rotate-180" : ""}
    >
      <path d="M2 12h19m-7-7 7 7-7 7" />
    </svg>
  );
}

function StudioView({
  model,
  active,
  initial,
  onReady,
}: {
  model: CarModel;
  active: boolean;
  initial: boolean;
  onReady: () => void;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      aria-hidden={!active}
      className={styles.view}
      data-active={active}
      data-initial={initial}
    >
      {failed ? (
        <p className="absolute inset-x-[12%] top-1/2 -translate-y-1/2 text-center text-sm text-mist">
          {model.hero.alt}
        </p>
      ) : (
        <HandoffView name={`car-studio-${model.slug}`}>
          <Image
            data-handoff-source={`studio-${model.slug}`}
            src={model.hero.src}
            alt={model.hero.alt}
            fill
            preload={initial}
            fetchPriority="high"
            sizes="(max-aspect-ratio: 1/1) 110vw, 100vw"
            onLoad={onReady}
            onError={() => {
              setFailed(true);
              onReady();
            }}
          />
        </HandoffView>
      )}
    </div>
  );
}

export function Arrival({ models }: { models: readonly CarModel[] }) {
  registerGsap();
  const section = useRef<HTMLElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const sweepProgress = useRef(0);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const [requested, setRequested] = useState(0);
  const [current, setCurrent] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const model = models[current];

  // Keep the last photograph painted until the requested image has decoded.
  // A second click can supersede a pending request without flashing black.
  function show(index: number) {
    setPrevious(current);
    setCurrent(index);
  }

  function advance(step: number) {
    const index = (requested + step + models.length) % models.length;
    setRequested(index);
    if (index === previous) show(index);
  }

  useGSAP(
    () => {
      if (reducedMotion || !document.querySelector("[data-boot]")) return;

      const entrance = gsap.timeline({ delay: 0.95 });
      intro.current = entrance;
      entrance
        .fromTo(
          "[data-ignition]",
          { opacity: 0 },
          { opacity: 1, duration: 0.3 },
        )
        .fromTo(
          "[data-blade]",
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: 0.58,
            ease: "power2.inOut",
          },
          0,
        )
        .fromTo(
          "[data-darkness]",
          { opacity: 1 },
          { opacity: 0, duration: 1.15, ease: "power4.out" },
          0.32,
        )
        .to("[data-ignition]", { opacity: 0, duration: 0.72 }, 0.66)
        .from(
          "[data-title-line]",
          { yPercent: 115, stagger: 0.09, duration: 1.05 },
          0.42,
        )
        .from(
          "[data-caption]",
          { y: 12, opacity: 0, stagger: 0.08, duration: 0.8 },
          0.65,
        );

      const skip = () => {
        entrance.progress(1);
      };
      const escape = (event: KeyboardEvent) => {
        if (event.key === "Escape") skip();
      };
      const button = document.querySelector("[data-boot] button");
      button?.addEventListener("click", skip);
      window.addEventListener("keydown", escape);
      return () => {
        button?.removeEventListener("click", skip);
        window.removeEventListener("keydown", escape);
        intro.current = null;
      };
    },
    { scope: section, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (reducedMotion || lite || deviceLite()) return;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "+=100%",
            pin: true,
            scrub: true,
            onUpdate: (self) => {
              sweepProgress.current = self.progress;
              if (self.progress > 0.03 && intro.current?.progress() !== 1)
                intro.current?.progress(1);
            },
          },
        })
        .to(
          "[data-headline]",
          { yPercent: -55, opacity: 0, duration: 0.32, ease: "none" },
          0,
        )
        .to(
          "[data-camera]",
          { scale: 1.12, yPercent: 3, duration: 1, ease: "none" },
          0,
        )
        .fromTo(
          "[data-marque]",
          { y: 280, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            ease: "power2.out",
          },
          0.24,
        )
        .to(
          "[data-floor-light]",
          { opacity: 1, scaleX: 1.3, duration: 0.65, ease: "none" },
          0.35,
        );

      // Follow the front axle as the pin releases. A separate lens keeps
      // the entrance, model selector and pinned framing reversible.
      gsap.to("[data-exit-lens]", {
        transformOrigin: "54% 62%",
        scale: 1.36,
        yPercent: 15,
        opacity: 0.32,
        ease: "none",
        scrollTrigger: {
          trigger: document.getElementById("manifesto"),
          start: "top bottom",
          end: "top 22%",
          scrub: true,
        },
      });
    },
    {
      scope: section,
      dependencies: [reducedMotion, lite],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={section}
      data-arrival=""
      className={styles.arrival}
      aria-label="Featured models"
    >
      <div
        data-hero-media=""
        data-segment={model.segment}
        className={styles.stage}
      >
        <div data-exit-lens="" className="absolute inset-0">
          <div data-camera="" className="absolute inset-0">
            {models.map((car, index) =>
              [current, previous, requested].includes(index) ? (
                <StudioView
                  key={car.slug}
                  model={car}
                  initial={index === 0 && previous === null}
                  active={current === index}
                  onReady={() => {
                    if (requested !== index || current === index) return;
                    show(index);
                  }}
                />
              ) : null,
            )}
            <svg
              viewBox="0 0 1600 900"
              aria-hidden="true"
              className="absolute inset-0 z-10 h-full w-full"
            >
              <defs>
                <clipPath id="studio-sky">
                  <path d={SKY[model.slug] ?? "M0 0H1600V200H0Z"} />
                </clipPath>
                <linearGradient id="studio-type" x2="0" y2="1">
                  <stop stopColor="#f4f1ea" stopOpacity=".88" />
                  <stop offset="1" stopColor="#c8b48c" stopOpacity=".15" />
                </linearGradient>
              </defs>
              <g clipPath="url(#studio-sky)">
                <g data-marque="" opacity="0">
                  <text
                    x="800"
                    y={model.segment === "suv" ? 250 : 334}
                    textAnchor="middle"
                    textLength="1310"
                    lengthAdjust="spacingAndGlyphs"
                    fontSize={model.name.length > 6 ? 270 : 305}
                    fontWeight="300"
                    fill="url(#studio-type)"
                  >
                    {model.name.toUpperCase()}
                  </text>
                </g>
              </g>
            </svg>
            <div data-darkness="" className={styles.darkness} />
            <svg
              data-ignition=""
              aria-hidden="true"
              viewBox="0 0 1600 900"
              className={styles.ignition}
            >
              <path
                data-blade=""
                pathLength="1"
                strokeDasharray="1"
                strokeWidth="7"
                d="M132 499C125 531 458 537 752 497"
              />
            </svg>
          </div>
        </div>
      </div>

      <LightSweep
        progressRef={sweepProgress}
        className="absolute inset-0 opacity-35"
      />
      <div data-floor-light="" className={styles.floor} />
      <div data-headline="" className={styles.heading}>
        <p
          data-caption=""
          className={styles.segment}
          aria-live="polite"
          aria-atomic="true"
        >
          {model.name} / {SEGMENT_LABEL[model.segment]}
        </p>
        <h1>
          <span>
            <span data-title-line="">Silence,</span>
          </span>{" "}
          <span>
            <em data-title-line="">in motion.</em>
          </span>
        </h1>
      </div>

      <div data-caption="" className={styles.controls}>
        <div>
          <Link
            href={`/models/${model.slug}`}
            data-handoff={`studio-${model.slug}`}
            prefetch={false}
            className={styles.discover}
          >
            Explore {model.name} <Arrow />
          </Link>
          <p key={model.slug} className={styles.tagline}>
            {model.tagline}
          </p>
        </div>
        <a
          href="#manifesto"
          className={styles.cue}
          onClick={(event) => {
            if (reducedMotion) return;
            event.preventDefault();
            const target = document.getElementById("manifesto");
            if (target)
              seekScroll(
                target.getBoundingClientRect().top + window.scrollY,
                "glide",
              );
          }}
        >
          Scroll
          <span aria-hidden="true" />
        </a>
        <div className={styles.switcher} aria-busy={current !== requested}>
          <div className={styles.count} aria-hidden="true">
            {String(current + 1).padStart(2, "0")}
            <span>
              <i
                style={{
                  transform: `scaleX(${(current + 1) / models.length})`,
                }}
              />
            </span>
            {String(models.length).padStart(2, "0")}
          </div>
          <button
            type="button"
            onClick={() => advance(-1)}
            aria-label="Previous model"
          >
            <Arrow reverse />
          </button>
          <button
            type="button"
            onClick={() => advance(1)}
            aria-label="Next model"
          >
            <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}
