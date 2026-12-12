import type { MetadataRoute } from "next";
import { localCars } from "@/lib/cars";
import { absoluteUrl } from "@/lib/seo";

/**
 * The public sitemap: the four static routes plus one page per model.
 *
 * No `lastModified` - the content lives in Git, which already owns the real
 * history, and reading the clock while prerendering is forbidden under Cache
 * Components. Priorities rank the home page, then the lineup, then the
 * conversion page.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const models = await localCars.list();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/models"), changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/reserve"), changeFrequency: "yearly", priority: 0.8 },
    { url: absoluteUrl("/marque"), changeFrequency: "yearly", priority: 0.6 },
  ];

  const modelRoutes: MetadataRoute.Sitemap = models.map((model) => ({
    url: absoluteUrl(`/models/${model.slug}`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...modelRoutes];
}
