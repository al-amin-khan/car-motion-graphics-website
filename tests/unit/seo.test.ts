import { describe, expect, it } from "vitest";
import { carModels } from "@/content/models";
import {
  absoluteUrl,
  buildMetadata,
  productJsonLd,
  serializeJsonLd,
  SITE_URL,
} from "@/lib/seo";

describe("seo helpers", () => {
  it("serializes JSON-LD without ever emitting a closing script tag", () => {
    const payload = {
      "@type": "Product",
      name: '</script><script>alert("x")</script>',
      note: "a & b > c \u2028 d",
    };

    const serialized = serializeJsonLd(payload);

    expect(serialized).not.toContain("</script>");
    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    // Escaping is cosmetic to the JSON: the parsed value is unchanged.
    expect(JSON.parse(serialized)).toEqual(payload);
  });

  it("resolves site-relative paths to absolute URLs", () => {
    expect(absoluteUrl("/")).toBe(`${SITE_URL}/`);
    expect(absoluteUrl("/models/aeon")).toBe(`${SITE_URL}/models/aeon`);
  });

  it("builds metadata with an absolute canonical and social image", () => {
    const metadata = buildMetadata({
      title: "Models",
      description: "The VEYRA lineup.",
      path: "/models",
    });

    expect(metadata.title).toBe("Models");
    expect(metadata.description).toBe("The VEYRA lineup.");
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/models`);

    const openGraph = metadata.openGraph as {
      images?: Array<{ url: string }>;
    };
    expect(openGraph.images?.[0]?.url).toMatch(/^https?:\/\/\S+/);
  });

  it("uses the absolute title escape hatch for the home page", () => {
    const metadata = buildMetadata({
      title: "VEYRA - Silence, in motion",
      description: "Home.",
      path: "/",
      absoluteTitle: true,
    });

    expect(metadata.title).toEqual({ absolute: "VEYRA - Silence, in motion" });
  });

  it("describes a model as a Product with a priced Offer", () => {
    const model = carModels[0];
    const data = productJsonLd(model) as {
      "@type": string;
      offers: { "@type": string; price: string; priceCurrency: string };
    };

    expect(data["@type"]).toBe("Product");
    expect(data.offers["@type"]).toBe("Offer");
    expect(data.offers.price).toBe(String(model.priceFrom));
    expect(data.offers.priceCurrency).toBe("USD");
  });
});
