import posthog from "posthog-js";

/**
 * Custom analytics events. Each is a no-op when PostHog isn't set up
 * (no token), and never throws.
 */
type Events = {
  /** Time a visitor spent with a home page section on screen. */
  section_viewed: { section: string; seconds: number };
  work_filter_changed: { filter: string; project_count: number };
  contact_submitted: { status: "success" | "error" };
};

export function track<E extends keyof Events>(
  event: E,
  properties: Events[E],
  options?: { beacon?: boolean },
) {
  try {
    if (!posthog.__loaded) return;
    posthog.capture(event, properties, options?.beacon ? { transport: "sendBeacon" } : undefined);
  } catch {
    // Analytics must never break the site.
  }
}
