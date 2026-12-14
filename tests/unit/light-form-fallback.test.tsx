import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LightFormFallback } from "@/components/model/LightFormFallback";
import {
  lightFormSpine,
  segmentGeometry,
  wheelAnchors,
} from "@/lib/configurator/geometry";

/**
 * The deterministic, always-available path of the light-form study. It is a
 * pure server-rendered SVG: the same silhouette the R3F scene draws, without a
 * canvas, client code or motion. It stands in under reduced motion, on lite
 * devices and when WebGL fails.
 */

afterEach(cleanup);

describe("LightFormFallback", () => {
  it("renders one champagne polyline and four wheels in an accessible SVG", () => {
    const { container } = render(
      <LightFormFallback segment="hypercar" tint="#c8b48c" />,
    );

    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(1);
    const svg = svgs[0];
    expect(svg).toHaveAttribute("viewBox", "-3 -2 6 4");
    expect(svg).toHaveAttribute("aria-hidden", "true");

    const polylines = container.querySelectorAll("polyline");
    expect(polylines).toHaveLength(1);
    expect(polylines[0]).toHaveAttribute("stroke", "#c8b48c");

    expect(container.querySelectorAll("circle")).toHaveLength(4);
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("flips y-up geometry into SVG space for the spine and the wheels", () => {
    const { container } = render(
      <LightFormFallback segment="hypercar" tint="#c8b48c" />,
    );

    // The tallest point in light-form space must be the most negative in SVG.
    const spine = lightFormSpine("hypercar");
    const apexY = Math.max(...spine.map(([, y]) => y));
    expect(apexY).toBe(1.12);

    const points = spine.map(([x, y]) => `${x},${-y}`).join(" ");
    expect(container.querySelector("polyline")).toHaveAttribute(
      "points",
      points,
    );
    expect(points).toContain(`-${apexY}`);
    expect(points).not.toContain(`,${apexY}`);

    const radius = segmentGeometry("hypercar").wheelRadius;
    const circles = container.querySelectorAll("circle");
    wheelAnchors("hypercar").forEach(([x, y], index) => {
      expect(circles[index]).toHaveAttribute("cx", String(x));
      expect(circles[index]).toHaveAttribute("cy", String(-y));
      expect(circles[index]).toHaveAttribute("r", String(radius));
    });
    // Wheel centres sit below the origin once y is flipped (radius 0.34).
    expect(circles[0]).toHaveAttribute("cy", "-0.34");
    expect(circles[3]).toHaveAttribute("cy", "-0.34");
  });

  it("leaves className to the caller and renders deterministically", () => {
    const first = render(
      <LightFormFallback
        segment="hypercar"
        tint="#c8b48c"
        className="studio-fallback"
      />,
    );
    expect(first.container.querySelector("svg")).toHaveClass(
      "studio-fallback",
    );

    const second = render(
      <LightFormFallback segment="hypercar" tint="#c8b48c" />,
    );
    expect(second.container.querySelector("svg")).not.toHaveAttribute("class");

    expect(second.container.innerHTML).toBe(
      render(<LightFormFallback segment="hypercar" tint="#c8b48c" />).container
        .innerHTML,
    );
  });
});
