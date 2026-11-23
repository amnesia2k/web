import "server-only";

import { defineLive } from "next-sanity/live";
import { client } from "./client";
import { typeTag } from "./tags";

/**
 * Live content. `sanityFetch` tags every result with the documents it read;
 * `<SanityLive />` (in the root layout) listens to Sanity's Live Content API
 * and expires exactly those tags when one of the documents is published, so
 * open pages refresh within seconds and nothing is refetched otherwise.
 *
 * Only published content is shown, so no tokens are needed.
 */
const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: false,
  browserToken: false,
});

export { SanityLive };

type FetchOptions<Query extends string> = {
  query: Query;
  params?: Record<string, unknown>;
  /** Document types the query reads; the webhook expires them by type. */
  types: string[];
};

/**
 * The site's one `'use cache'` boundary around Sanity. Results are cached
 * until the content changes (see `cacheLife` in next.config.ts).
 */
export async function fetchSanity<const Query extends string>({
  query,
  params = {},
  types,
}: FetchOptions<Query>) {
  "use cache";
  const { data } = await sanityFetch({
    query,
    params,
    perspective: "published",
    stega: false,
    tags: types.map(typeTag),
  });
  return data;
}
