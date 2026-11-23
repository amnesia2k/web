"use client";

import Image, { type ImageProps } from "next/image";
import type { ImageAsset } from "@/content/types";
import { sanityImageLoader } from "@/sanity/lib/image-loader";

type SanityImageProps = Omit<ImageProps, "src" | "alt" | "width" | "height" | "loader"> & {
  image: ImageAsset;
};

/**
 * next/image for a Sanity image: sized by Sanity's CDN, with the blurred
 * preview Sanity generates shown while the full image loads.
 */
export function SanityImage({ image, ...props }: SanityImageProps) {
  return (
    <Image
      {...props}
      loader={sanityImageLoader}
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      placeholder={image.blurDataURL ? "blur" : "empty"}
      blurDataURL={image.blurDataURL}
    />
  );
}
