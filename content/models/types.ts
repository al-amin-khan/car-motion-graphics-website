/**
 * The VEYRA content model.
 *
 * These types mirror the shape a CMS would serve, so `lib/cars.ts` can swap
 * `LocalCarRepository` for a CMS adapter without any component changing.
 * Keep content files declarative data only - no JSX, no layout concerns.
 */

export type CarSegment = "hypercar" | "sedan" | "suv" | "gt";

/** A planned or generated image. Paths are site-relative (`public/` is the root). */
export interface ImageRef {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Spec {
  label: string;
  value: string;
  unit?: string;
}

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
  heroVariant: ImageRef;
}

export interface Trim {
  id: string;
  name: string;
  priceDelta: number;
  highlights: string[];
}

/** Optional 3D asset for a model. Without one, the light-form study stands in. */
export interface Model3DAsset {
  /** Contract version, so a future asset revision is explicit in content. */
  version: 1;
  /** Model GLB. When absent, the light-form study is the stand-in. */
  modelUrl?: string;
  /** Wheel GLBs keyed by the same ids the static preview uses. */
  wheels?: Record<string, string>;
}

export interface CarModel {
  slug: string;
  name: string;
  segment: CarSegment;
  tagline: string;
  thesis: string;
  /** Starting price in USD. */
  priceFrom: number;
  hero: ImageRef;
  /** 4:5 portrait crop used by the home lineup panels. */
  lineup: ImageRef;
  gallery: ImageRef[];
  /** Ordered 360 turntable frames, when a real orbit set exists. */
  orbit?: ImageRef[];
  keySpecs: Spec[];
  performanceSpecs: Spec[];
  colors: ColorOption[];
  trims: Trim[];
  /** Story paragraphs, in reading order. */
  story: string[];
  /** Position in the lineup, ascending. */
  order: number;
  /** Optional 3D asset; the light-form study stands in when this is absent. */
  model3d?: Model3DAsset;
}
