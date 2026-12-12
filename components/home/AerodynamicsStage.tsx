"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { ScrollRail } from "@/components/motion/ScrollRail";
import { seekScroll } from "@/components/motion/SmoothScroll";
import type { ImageRef, Spec } from "@/content/models/types";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { ScrollTrigger, gsap, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";
import { Airflow } from "./Airflow";
import styles from "./AerodynamicsStage.module.css";

const SHOTS = [
  { name: "Outline", position: 0.24 },
  { name: "Airflow", position: 0.54 },
  { name: "Finish", position: 1 },
] as const;

// Distances are in the SVG's viewBox. Both wheels share one rotor via <use>.
// The drawing faces left, so positive road travel turns the spokes anticlockwise.
const RADIUS = 116 * 0.68;
const TRAVEL = 1360;
const RUN = { duration: 0.54, ease: "power2.inOut" };

export function AerodynamicsStage({
  profile,
  photograph,
  drag,
  name,
}: {
  profile: string;
  photograph: ImageRef;
  drag?: Spec;
  name: string;
}) {
  registerGsap();

  const section = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const [failed, setFailed] = useState(false);
  const staticMode = reducedMotion || lite;
  const facts = [
    ["Silhouette", "A single arc from nose to tail."],
    [
      "Drag coefficient",
      drag ? `${drag.value} ${drag.unit ?? "Cd"}` : "Low resistance.",
    ],
    ["Underbody", "A sealed floor guides air to the diffuser."],
  ];

  useGSAP(
    () => {
      const root = section.current;
      if (!root || staticMode || deviceLite()) return;

      // Read all path lengths before the first style write. Interleaving
      // SVG measurements with dash changes forces repeated layout at boot.
      const starts = { body: 0.13, glass: 0, wheels: 0.055, details: 0.1 };
      const strokes = Object.entries(starts).flatMap(([group, start]) =>
        Array.from(
          root.querySelectorAll<SVGGeometryElement>(`[data-draw="${group}"]`),
          (path, i) => ({
            path,
            length: path.getTotalLength(),
            body: group === "body",
            at: start + i * 0.004,
          }),
        ),
      );

      // Open the card during its approach so the first pinned frame already
      // has a recognisable silhouette. Only children of the pin move.
      const entry = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 85%",
          end: "top top",
          scrub: true,
        },
      });
      entry.from(
        "[data-study]",
        {
          xPercent: 14,
          scale: 0.88,
          ease: "power2.out",
          duration: 1,
        },
        0,
      );

      const buttons = root.querySelectorAll("button");
      let selected = -1;
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=210%",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          onUpdate: ({ progress }) => {
            const next = progress < 0.3 ? 0 : progress < 0.8 ? 1 : 2;
            if (selected === next) return;
            selected = next;
            buttons.forEach((button, i) =>
              button.setAttribute("aria-pressed", String(i === next)),
            );
          },
        },
      });
      pin.current = timeline.scrollTrigger ?? null;

      // The pinned timeline is one unit long. Its time is the fraction of
      // actual scroll distance, including when the user drags the rail.
      for (const { path, length, body, at } of strokes) {
        (body ? entry : timeline).fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            duration: body ? 0.87 : 0.105,
            ease: "none",
          },
          at,
        );
      }

      timeline
        .from(
          "[data-callout]",
          { opacity: 0, y: 12, duration: 0.1, stagger: 0.055 },
          0.01,
        )
        .to(
          "[data-study-name]",
          { xPercent: -60, opacity: 0, duration: 0.16, ease: "none" },
          0.23,
        )
        .fromTo(
          "[data-car]",
          { xPercent: 15, scale: 0.7 },
          { xPercent: -10, scale: 0.81, duration: 0.4, ease: "power2.inOut" },
          0.22,
        )
        .to(
          "[data-car]",
          { xPercent: 0, scale: 1, duration: 0.2, ease: "power2.inOut" },
          0.62,
        )
        .fromTo(
          "[data-airflow]",
          { opacity: 0 },
          { opacity: 1, duration: 0.1, ease: "none" },
          0.3,
        )
        .to(
          "[data-rotor]",
          {
            transformOrigin: "50% 50%",
            rotation: ((-TRAVEL / RADIUS) * 180) / Math.PI,
            ...RUN,
          },
          0.24,
        )
        .fromTo("[data-road]", { x: -TRAVEL }, { x: 0, ...RUN }, 0.24)
        .to("[data-stream]", { strokeDashoffset: -TRAVEL, ...RUN }, 0.24)
        .from(
          "[data-wake]",
          {
            scaleX: 0.75,
            transformOrigin: "50% 50%",
            duration: 0.3,
            ease: "none",
          },
          0.24,
        )
        .to(
          "[data-airflow]",
          { opacity: 0, duration: 0.11, ease: "none" },
          0.69,
        )
        .fromTo(
          "[data-finish]",
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.18, ease: "power2.inOut" },
          0.82,
        )
        .fromTo(
          "[data-scroll-rail]",
          { value: 0 },
          { value: 100, duration: 1, ease: "none" },
          0,
        );

      return () => {
        pin.current = null;
      };
    },
    { scope: section, dependencies: [staticMode], revertOnUpdate: true },
  );

  function visit(position: number) {
    const trigger = pin.current;
    if (trigger)
      seekScroll(
        trigger.start + position * (trigger.end - trigger.start),
        "glide",
      );
  }

  return (
    <div
      ref={section}
      data-aerodynamics-stage=""
      className={styles.stage}
      data-static={staticMode}
    >
      <div data-study="" className={styles.study}>
        <figure className={styles.card}>
          <div className={styles.header}>
            <p>
              {name} <span>/</span> Flow study
            </p>
            {!staticMode && (
              <div
                role="group"
                aria-label="Aerodynamics views"
                className={styles.shots}
              >
                {SHOTS.map(({ name, position }, index) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={index === 0}
                    onClick={() => visit(position)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className={styles.tunnel}>
            {!staticMode && (
              <span
                data-study-name=""
                aria-hidden="true"
                className={styles.name}
              >
                {name}
              </span>
            )}
            <div data-car="" className={styles.car}>
              <div
                data-profile=""
                className="absolute inset-0 [&_svg]:h-full [&_svg]:w-full"
                dangerouslySetInnerHTML={{ __html: profile }}
              />
              {!staticMode && (
                <>
                  <Airflow />
                  {/* Keep this crop aligned with the SVG's translate(53 -98) scale(.68). */}
                  <div data-finish="" className={styles.finish}>
                    {!failed && (
                      <Image
                        {...photograph}
                        alt={photograph.alt}
                        sizes="(max-width: 1400px) 91vw, 1240px"
                        onError={() => setFailed(true)}
                      />
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
          <figcaption className={styles.annotations}>
            {facts.map(([label, text]) => (
              <div data-callout="" key={label}>
                <p>{label}</p>
                <p>{text}</p>
              </div>
            ))}
          </figcaption>
        </figure>
        {!staticMode && (
          <ScrollRail pin={pin} label="Scrub the aerodynamics study" />
        )}
      </div>
    </div>
  );
}
