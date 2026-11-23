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
