import { NextResponse, type NextRequest } from "next/server";
import { client } from "@/sanity/lib/client";
import { PROJECT_SLUGS_QUERY } from "@/sanity/queries";

/**
 * Unknown /work/<slug> paths would otherwise stream the not-found UI with a
 * 200 status (the page shell is sent before notFound() runs). Rewriting to
 * an unmatched path gives crawlers a real 404.
 *
 * Proxy can't use Next's cache, so the published slugs are kept in memory:
 * refreshed at most once a minute, and straight away when a slug isn't
 * known yet (at most every 10 seconds), so a newly published project is
 * never turned away. If Sanity can't be reached, requests pass through and
 * the page's own notFound() still applies.
 */
const REFRESH_MS = 60_000;
const UNKNOWN_SLUG_REFRESH_MS = 10_000;

let slugs = new Set<string>();
let fetchedAt = 0;
let pending: Promise<void> | null = null;

function refreshSlugs() {
  pending ??= client
    .fetch(PROJECT_SLUGS_QUERY, {}, { tag: "proxy.project-slugs" })
    .then((result) => {
      slugs = new Set(result);
      fetchedAt = Date.now();
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

async function isKnownSlug(slug: string) {
  const age = Date.now() - fetchedAt;
  if (age > REFRESH_MS || (!slugs.has(slug) && age > UNKNOWN_SLUG_REFRESH_MS)) {
    await refreshSlugs();
  }
  return slugs.has(slug);
}

export async function proxy(request: NextRequest) {
  const slug = decodeURIComponent(request.nextUrl.pathname.split("/")[2] ?? "");
  if (!slug) return NextResponse.next();

  try {
    if (!(await isKnownSlug(slug))) {
      return NextResponse.rewrite(new URL("/_project-not-found", request.url));
    }
  } catch {
    // Sanity unreachable: let the page decide.
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/work/:slug",
};
