import { readFileSync } from "node:fs";
import { carModels } from "@/content/models";
import { describe, expect, it } from "vitest";
import {
  GLB_ACCENT_MATERIAL,
  GLB_BODY_MATERIAL,
  GLB_WHEEL_ANCHORS,
  has3DAsset,
} from "@/lib/configurator/contract";
import {
  lightFormSpine,
  segmentGeometry,
  wheelAnchors,
} from "@/lib/configurator/geometry";
import { WHEEL_OPTIONS, wheelPattern } from "@/lib/configurator/wheels";

describe("segment geometry", () => {
  it("has its own light-form table for each segment", () => {
    expect(segmentGeometry("hypercar")).toEqual({
      length: 5,
      height: 1.12,
      apexX: 0.42,
      wheelRadius: 0.34,
      wheelSpacing: 2.9,
    });
    expect(segmentGeometry("sedan")).toEqual({
      length: 5.3,
      height: 1.48,
      apexX: 0.5,
      wheelRadius: 0.36,
      wheelSpacing: 3.1,
    });
    expect(segmentGeometry("suv")).toEqual({
      length: 5.1,
      height: 1.78,
      apexX: 0.55,
      wheelRadius: 0.39,
      wheelSpacing: 3,
    });
    expect(segmentGeometry("gt")).toEqual({
      length: 4.9,
      height: 1.32,
      apexX: 0.46,
      wheelRadius: 0.36,
      wheelSpacing: 2.85,
    });
  });

  it("builds a deterministic eight-point spine pinned to the ends and apex", () => {
    const spine = lightFormSpine("hypercar");

    expect(spine).toHaveLength(8);
    expect(spine[0][0]).toBe(-2.5);
    expect(spine[7][0]).toBe(2.5);
    expect(spine[3][1]).toBe(1.12);
    expect(lightFormSpine("hypercar")).toEqual(spine);
  });

  it("places four wheels at the wheelbase ends on a shared track", () => {
    const anchors = wheelAnchors("gt");

    expect(anchors).toHaveLength(4);
    expect(anchors.map((anchor) => anchor[0])).toEqual([
      -1.425, -1.425, 1.425, 1.425,
    ]);
    expect(anchors.map((anchor) => anchor[2])).toEqual([0.45, -0.45, 0.45, -0.45]);
  });
});

describe("wheel options", () => {
  it("returns the exact drawing pattern for each wheel id", () => {
    expect(wheelPattern("turbine")).toEqual({ spokes: 12, swirl: 0.35, rim: 0.94 });
    expect(wheelPattern("aero")).toEqual({ spokes: 5, swirl: 0, rim: 1 });
    expect(wheelPattern("blade")).toEqual({ spokes: 10, swirl: 0.12, rim: 0.9 });
  });

  it("lists the three finishes in the static preview order", () => {
    expect(WHEEL_OPTIONS).toEqual([
      { id: "turbine", name: "Turbine", detail: "21″ forged alloy" },
      { id: "aero", name: "Aero", detail: "22″ aero disc" },
      { id: "blade", name: "Blade", detail: "22″ ten-blade" },
    ]);
  });
});

describe("asset contract", () => {
  it.each(carModels)("$slug ships a complete, paintable GLB", ({ slug, model3d }) => {
    expect(model3d?.modelUrl).toBe(`/media/models/${slug}/${slug}.glb`);
    const glb = readFileSync(`public${model3d!.modelUrl}`);
    expect(glb.toString("ascii", 0, 4)).toBe("glTF");
    expect(glb.readUInt32LE(4)).toBe(2);
    expect(glb.readUInt32LE(8)).toBe(glb.length);
    // GLB starts with a 12-byte header and an 8-byte JSON chunk header.
    const json = glb.toString("utf8", 20, 20 + glb.readUInt32LE(12));
    const { nodes, materials } = JSON.parse(json);
    for (const name of GLB_WHEEL_ANCHORS) {
      expect(nodes).toContainEqual(expect.objectContaining({ name }));
    }
    for (const name of [GLB_BODY_MATERIAL, GLB_ACCENT_MATERIAL]) {
      expect(materials).toContainEqual(expect.objectContaining({ name }));
    }
  });

  it("reports an asset only when a model URL is present", () => {
    expect(has3DAsset(undefined)).toBe(false);
    expect(has3DAsset({ version: 1 })).toBe(false);
    expect(
      has3DAsset({ version: 1, modelUrl: "/media/models/aeon.study.glb" }),
    ).toBe(true);
  });

  it("names the GLB body, accent and wheel anchors the viewer reads", () => {
    expect(GLB_BODY_MATERIAL).toBe("veyra_body");
    expect(GLB_ACCENT_MATERIAL).toBe("veyra_accent");
    expect(GLB_WHEEL_ANCHORS).toEqual([
      "veyra_wheel_fl",
      "veyra_wheel_fr",
      "veyra_wheel_rl",
      "veyra_wheel_rr",
    ]);
  });
});
