import type { Model3DAsset } from "@/content/models/types";

/** GLB material name for the paintable body surface. */
export const GLB_BODY_MATERIAL = "veyra_body";

/** GLB material name for the accent surface. */
export const GLB_ACCENT_MATERIAL = "veyra_accent";

/** GLB wheel anchor nodes, in front-left, front-right, rear-left, rear-right order. */
export const GLB_WHEEL_ANCHORS = [
  "veyra_wheel_fl",
  "veyra_wheel_fr",
  "veyra_wheel_rl",
  "veyra_wheel_rr",
] as const;

/** True when an asset supplies a model GLB the viewer can load. */
export function has3DAsset(asset?: Model3DAsset): boolean {
  return typeof asset?.modelUrl === "string" && asset.modelUrl.length > 0;
}
