import posthog from "posthog-js";

/**
 * PostHog analytics: pageviews (including /work/<slug> modals), clicks,
 * scroll depth, heatmaps and session replay are captured automatically.
 * Custom events live in src/lib/analytics.ts.
 *
 * Requests go to /ingest on this site, which next.config.ts rewrites to
 * PostHog, so ad blockers don't drop them. Without a token, nothing loads.
 */
const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

if (token) {
  try {
    posthog.init(token, {
      api_host: "/ingest",
      ui_host: "https://us.posthog.com",
      defaults: "2026-08-30",
      // Replays never record what people type into the contact form.
      session_recording: { maskAllInputs: true },
    });
    // Lets dashboards filter out local testing.
    posthog.register({ environment: process.env.NODE_ENV });
  } catch {
    // Analytics must never break the site.
  }
}
