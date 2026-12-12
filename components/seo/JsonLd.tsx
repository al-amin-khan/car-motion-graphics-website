import { serializeJsonLd } from "@/lib/seo";

interface JsonLdProps {
  /** A schema.org node, e.g. `organizationJsonLd()` or `productJsonLd(model)`. */
  data: Record<string, unknown>;
}

/**
 * Renders schema.org structured data as an `application/ld+json` script.
 *
 * `dangerouslySetInnerHTML` is the standard way to emit a JSON-LD block (React
 * would otherwise treat the JSON as children). It is safe here because the
 * payload never contains raw markup: `serializeJsonLd` escapes `<`, `>` and
 * `&`, so a value like `</script>` cannot close the tag - the CMS seam cannot
 * turn content into executable markup.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
