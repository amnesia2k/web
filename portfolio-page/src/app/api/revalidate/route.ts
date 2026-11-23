import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { typeTag } from "@/sanity/lib/tags";

/**
 * Backup for <SanityLive />. Live updates reach the site only while someone
 * has it open; this webhook expires cached content on every publish, so the
 * next visitor gets fresh content even if nobody was online.
 *
 * Set up in sanity.io/manage → API → Webhooks:
 *   URL:        https://<your-domain>/api/revalidate
 *   Dataset:    production
 *   Trigger on: Create, Update, Delete
 *   Projection: {_type}
 *   Secret:     the value of SANITY_REVALIDATE_SECRET
 */
type WebhookPayload = { _type?: string };

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return new Response("SANITY_REVALIDATE_SECRET is not set.", { status: 500 });
  }

  try {
    // Waits for the Content Lake to settle, so the refetch sees the change.
    const { isValidSignature, body } = await parseBody<WebhookPayload>(request, secret, true);
    if (!isValidSignature) {
      return new Response("Invalid signature.", { status: 401 });
    }
    if (!body?._type) {
      return new Response("Missing _type in the webhook projection.", { status: 400 });
    }

    // Fresh content on the very next request, not after a stale render.
    revalidateTag(typeTag(body._type), { expire: 0 });
    return Response.json({ revalidated: typeTag(body._type), now: Date.now() });
  } catch (error) {
    console.error("Sanity revalidate webhook failed:", error);
    return new Response("Could not process the webhook.", { status: 500 });
  }
}
