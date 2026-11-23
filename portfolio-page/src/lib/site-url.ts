/**
 * Absolute site URL for metadata, the sitemap and OG images.
 * Set SITE_URL in production; Vercel's production domain is used as a
 * fallback, then localhost.
 */
export function getSiteUrl() {
  if (process.env.SITE_URL) return new URL(process.env.SITE_URL);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return new URL("http://localhost:3000");
}

/**
 * Only the production deployment is indexed. Previews and local builds stay
 * `noindex`, as the old static site was. Set SITE_INDEXABLE=true to force it
 * on any other host.
 */
export function isIndexable() {
  return process.env.SITE_INDEXABLE === "true" || process.env.VERCEL_ENV === "production";
}
