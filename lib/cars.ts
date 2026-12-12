import { carModels } from "@/content/models";
import type { CarModel } from "@/content/models";

/**
 * The CMS seam. A future `CmsCarRepository` implements this same interface and
 * no component changes; pages only ever talk to a `CarRepository`.
 */
export interface CarRepository {
  list(): Promise<CarModel[]>;
  bySlug(slug: string): Promise<CarModel | null>;
  /** The model after `slug` in lineup order, cycling from the last to the first. */
  next(slug: string): Promise<CarModel>;
}

/**
 * Reads the typed content files in `content/models/`.
 * `list()` is always sorted by `order`; `next()` follows that same order and
 * cycles. An unknown slug resolves to the first model for `next()`, and to
 * `null` for `bySlug()`.
 */
export class LocalCarRepository implements CarRepository {
  private readonly models: readonly CarModel[];

  constructor(models: readonly CarModel[] = carModels) {
    this.models = models;
  }

  async list(): Promise<CarModel[]> {
    return this.ordered();
  }

  async bySlug(slug: string): Promise<CarModel | null> {
    return this.models.find((model) => model.slug === slug) ?? null;
  }

  async next(slug: string): Promise<CarModel> {
    const ordered = this.ordered();
    if (ordered.length === 0) {
      throw new Error("CarRepository.next(): the lineup is empty");
    }
    const index = ordered.findIndex((model) => model.slug === slug);
    return ordered[(index + 1) % ordered.length];
  }

  private ordered(): CarModel[] {
    return [...this.models].sort((a, b) => a.order - b.order);
  }
}

export const localCars: CarRepository = new LocalCarRepository();
