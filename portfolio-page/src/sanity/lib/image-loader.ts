import type { ImageLoaderProps } from "next/image";

/**
 * next/image loader for cdn.sanity.io: Sanity resizes and picks the best
 * format (AVIF/WebP) itself, so images skip Next's optimizer entirely.
 */
export function sanityImageLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "max");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 85));
  return url.href;
}
