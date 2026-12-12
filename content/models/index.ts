import { aeon } from "./aeon";
import { lucent } from "./lucent";
import { meridian } from "./meridian";
import type { CarModel } from "./types";
import { vesper } from "./vesper";

export type { CarModel, CarSegment, ColorOption, ImageRef, Spec, Trim } from "./types";
export { aeon, lucent, meridian, vesper };

/** The full lineup, in `order`. Consumers should prefer `CarRepository.list()`. */
export const carModels: readonly CarModel[] = [aeon, lucent, meridian, vesper];
