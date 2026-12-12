import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/**
 * Everything is public: the 404 is the only unwelcome page, and it is
 * non-indexable by status code, not by rule. The sitemap pointer is the one
 * line crawlers need.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
