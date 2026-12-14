import type { Metadata } from "next";
import type { CarModel } from "@/content/models";

/**
 * The SEO surface's single source of truth.
 *
 * Every URL the site emits - canonicals, Open Graph images, the sitemap, the
 * robots pointer, JSON-LD - is built from `SITE_URL` here, so deployment only
 * has to set one environment variable. See
 * `docs/decisions/0008-site-url-and-seo-surface.md`.
 */

/**
 * Placeholder origin for builds and local runs without configuration.
 * `.example` is reserved (RFC 2606) and can never resolve, so an unset
 * variable fails safe: nothing pretends to be the real domain. Deployments
 * set `NEXT_PUBLIC_SITE_URL` to the production origin.
 */
const FALLBACK_SITE_URL = "https://veyra.example";

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  // `new URL` throws on a malformed value: fail at build, not with broken
  // canonical URLs in production.
  const url = new URL(raw && raw.length > 0 ? raw : FALLBACK_SITE_URL);
  // absoluteUrl() joins site-relative paths onto the origin root. A path,
  // query or fragment here would be silently dropped from canonicals, OG
  // images and the sitemap while Organization.url kept it - fail instead.
  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be a bare origin (scheme + host), with no path, query or fragment",
    );
  }
  // Normalized without a trailing slash so route paths join predictably.
  return url.toString().replace(/\/$/, "");
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "VEYRA";
export const SITE_DESCRIPTION =
  "VEYRA - next-generation luxury electric vehicles. Silence, in motion.";

/** Resolves a site-relative path (`/models/aeon`) to an absolute URL. */
export function absoluteUrl(path = "/"): string {
  return new URL(path, `${SITE_URL}/`).toString();
}

export interface OgImage {
  /** Site-relative (`/media/...`) or absolute. */
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

/** The brand social card, used by every page without its own imagery. */
export const DEFAULT_OG_IMAGE: OgImage = {
  url: "/media/og/veyra-og.jpg",
  width: 1200,
  height: 630,
  alt: "The VEYRA wordmark, wide-tracked in porcelain on an obsidian field.",
};

export interface SeoPage {
  /**
   * The page title without the site suffix - or the full title when
   * `absoluteTitle` is set (the home page, which owns the brand line).
   */
  title: string;
  description: string;
  /** Route path of the page, e.g. `/models/aeon`. Becomes the canonical URL. */
  path: string;
  image?: OgImage;
  type?: "website" | "article";
  absoluteTitle?: boolean;
}

/**
 * Builds a page's complete metadata: title (through the layout template
 * unless absolute), description, canonical URL, Open Graph and Twitter card.
 * URL fields are absolute by construction - never trust `metadataBase` alone
 * to resolve a relative image.
 */
export function buildMetadata(page: SeoPage): Metadata {
  const canonical = absoluteUrl(page.path);
  const image = page.image ?? DEFAULT_OG_IMAGE;
  const imageUrl = absoluteUrl(image.url);
  const socialTitle = page.absoluteTitle
    ? page.title
    : `${page.title} | ${SITE_NAME}`;

  return {
    title: page.absoluteTitle ? { absolute: page.title } : page.title,
    description: page.description,
    alternates: { canonical },
    openGraph: {
      type: page.type ?? "website",
      title: socialTitle,
      description: page.description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_US",
      images: [{ ...image, url: imageUrl }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: page.description,
      images: [imageUrl],
    },
  };
}

/** Organization structured data for the home page. */
export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    legalName: "VEYRA Automotive",
    url: SITE_URL,
    logo: absoluteUrl("/brand/veyra-wordmark.svg"),
    description: SITE_DESCRIPTION,
  };
}

/** Product + Offer structured data for a model page. */
export function productJsonLd(model: CarModel): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${SITE_NAME} ${model.name}`,
    description: model.thesis,
    image: absoluteUrl(model.hero.src),
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/models/${model.slug}`),
      price: String(model.priceFrom),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

/**
 * Serializes structured data for a `<script type="application/ld+json">`
 * block. `JSON.stringify` alone is not safe inside a script element: a value
 * containing `</script>` would close the tag and turn content into markup.
 * Escaping the HTML-significant characters (and the JS line separators) keeps
 * the payload inert while still parsing as the same JSON. Today's data is
 * locally authored, but the content repository is the CMS seam - a future
 * adapter must not be able to inject markup here.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
