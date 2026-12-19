import type { NextConfig } from "next";
import { sanity } from "next-sanity/live/cache-life";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // Sanity content is cached until it changes: <SanityLive /> and the
  // revalidate webhook expire it on publish, so no time-based refresh.
  cacheLife: {
    default: sanity,
  },
  partialPrefetching: true,
  // PostHog analytics are sent through this site (/ingest) rather than
  // straight to posthog.com, so ad blockers don't drop them. See
  // src/instrumentation-client.ts.
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ];
  },
  // PostHog's API paths end in a slash; redirecting them would break ingestion.
  skipTrailingSlashRedirect: true,
  reactCompiler: true,
  images: {
    // Sanity images are resized by Sanity's CDN (see src/sanity/lib/image.ts),
    // so Next only needs to allow the host.
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
    // Cache optimized images for a year. Safe because image URLs are
    // content-addressed: a new upload gets a new URL rather than reusing one.
    minimumCacheTTL: 31536000,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
