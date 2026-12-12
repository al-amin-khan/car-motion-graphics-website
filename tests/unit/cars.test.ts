import { describe, expect, it } from "vitest";
import { carModels } from "@/content/models";
import { LocalCarRepository, localCars } from "@/lib/cars";

describe("local car repository", () => {
  it("lists the four models in lineup order", async () => {
    const models = await localCars.list();

    expect(models).toHaveLength(4);
    expect(models.map((model) => model.slug)).toEqual([
      "aeon",
      "lucent",
      "meridian",
      "vesper",
    ]);
    expect(models.map((model) => model.order)).toEqual([1, 2, 3, 4]);
  });

  it("sorts by order even when the source data is unsorted", async () => {
    const repository = new LocalCarRepository([...carModels].reverse());

    const models = await repository.list();

    expect(models.map((model) => model.slug)).toEqual([
      "aeon",
      "lucent",
      "meridian",
      "vesper",
    ]);
  });

  it("finds a model by slug", async () => {
    const aeon = await localCars.bySlug("aeon");

    expect(aeon?.name).toBe("Aeon");
    expect(aeon?.segment).toBe("hypercar");
  });

  it("returns null for an unknown slug", async () => {
    await expect(localCars.bySlug("nope")).resolves.toBeNull();
  });

  it("advances to the next model in lineup order", async () => {
    const next = await localCars.next("aeon");

    expect(next.slug).toBe("lucent");
  });

  it("cycles from the last model back to the first", async () => {
    const next = await localCars.next("vesper");

    expect(next.slug).toBe("aeon");
  });

  it("fails loudly when the lineup is empty", async () => {
    const empty = new LocalCarRepository([]);

    await expect(empty.next("aeon")).rejects.toThrow("lineup is empty");
  });

  it("has unique slugs and orders across the lineup", () => {
    expect(new Set(carModels.map((model) => model.slug)).size).toBe(carModels.length);
    expect(new Set(carModels.map((model) => model.order)).size).toBe(carModels.length);
  });

  for (const model of carModels) {
    describe(`model "${model.slug}"`, () => {
      it("is complete enough to render", () => {
        expect(model.colors.length).toBeGreaterThanOrEqual(2);
        expect(model.trims.length).toBeGreaterThanOrEqual(3);
        expect(model.keySpecs.length).toBeGreaterThan(0);
        expect(model.story.length).toBeGreaterThan(0);
        expect(model.gallery.length).toBeGreaterThan(0);
        expect(model.tagline.length).toBeGreaterThan(0);
        expect(model.thesis.length).toBeGreaterThan(0);
      });

      it("points every image at its planned media folder with real alt text", () => {
        const images = [
          model.hero,
          model.lineup,
          ...model.gallery,
          ...model.colors.map((color) => color.heroVariant),
        ];

        for (const image of images) {
          expect(image.src).toMatch(new RegExp(`^/media/models/${model.slug}/`));
          expect(image.alt.length).toBeGreaterThan(20);
          expect(image.width).toBeGreaterThan(0);
          expect(image.height).toBeGreaterThan(0);
        }
      });

      it("has unique color and trim ids", () => {
        expect(new Set(model.colors.map((color) => color.id)).size).toBe(
          model.colors.length,
        );
        expect(new Set(model.trims.map((trim) => trim.id)).size).toBe(model.trims.length);
      });
    });
  }
});
