import { createImageUrlBuilder } from "@sanity/image-url";
import type { ImageAsset } from "@/content/types";
import { dataset, projectId } from "../env";
import type { PROJECTS_QUERY_RESULT } from "../types";

const builder = createImageUrlBuilder({ projectId, dataset });

/** A `contentImage` as the queries project it (alt text plus the image and its metadata). */
export type RawImage = PROJECTS_QUERY_RESULT[number]["mainImage"];

/**
 * A Sanity image as an `ImageAsset`: the URL keeps the editor's crop, and
 * the width and height are the cropped size, so the layout reserves exactly
 * the right space. Sizes are added per screen by `sanityImageLoader`.
 * Returns null for an image that has no file yet.
 */
export function toImageAsset(raw: RawImage, fallbackAlt: string): ImageAsset | null {
  const asset = raw?.image?.asset;
  const dimensions = asset?.metadata?.dimensions;
  if (!asset?._id || !dimensions?.width || !dimensions.height) return null;

  const crop = raw?.image?.crop;
  const keepX = 1 - (crop?.left ?? 0) - (crop?.right ?? 0);
  const keepY = 1 - (crop?.top ?? 0) - (crop?.bottom ?? 0);

  const src = builder
    .image({
      asset: { _ref: asset._id },
      crop: crop ?? undefined,
      hotspot: raw?.image?.hotspot ?? undefined,
    })
    .url();

  return {
    src,
    width: Math.round(dimensions.width * keepX),
    height: Math.round(dimensions.height * keepY),
    alt: raw?.alt?.trim() || fallbackAlt,
    blurDataURL: asset.metadata?.lqip ?? undefined,
  };
}
