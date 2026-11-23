/**
 * Sanity connection settings. The project ID and dataset are public; the
 * site fails fast with a clear message when either is missing.
 */
function required(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy it from .env.example into .env.local.`);
  }
  return value;
}

// `process.env.NEXT_PUBLIC_*` must be read with literal names so Next can
// inline them in client bundles.
export const projectId = required(
  "NEXT_PUBLIC_SANITY_PROJECT_ID",
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
);

export const dataset = required("NEXT_PUBLIC_SANITY_DATASET", process.env.NEXT_PUBLIC_SANITY_DATASET);

export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-11-01";
