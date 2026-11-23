import "server-only";

import type { Domain, Intro, Testimonial } from "@/content/types";
import { fetchSanity } from "../lib/live";
import { DOMAINS_QUERY, INTRO_QUERY, TESTIMONIALS_QUERY } from "../queries";

/**
 * Shown until the Introduction is published in the Studio, so the section
 * is never empty.
 */
const INTRO_FALLBACK: Intro = {
  location: "Lagos, Nigeria",
  statement: "I build software that brings ~ideas~ to life.",
  body: "I’m a TypeScript fullstack engineer working across web, server, and mobile. I like turning ==messy requirements== into software that feels simple to use.",
};

export async function getIntro(): Promise<Intro> {
  const intro = await fetchSanity({ query: INTRO_QUERY, types: ["intro"] });
  return {
    location: intro?.location?.trim() || INTRO_FALLBACK.location,
    statement: intro?.statement?.trim() || INTRO_FALLBACK.statement,
    body: intro?.body?.trim() || INTRO_FALLBACK.body,
  };
}

/** Work filters that at least one project uses, in display order. */
export async function getDomains(): Promise<Domain[]> {
  const domains = await fetchSanity({ query: DOMAINS_QUERY, types: ["domain", "project"] });
  return domains.flatMap((domain) =>
    domain.title?.trim() ? [{ slug: domain.slug, title: domain.title.trim() }] : [],
  );
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const testimonials = await fetchSanity({
    query: TESTIMONIALS_QUERY,
    types: ["testimonial", "project"],
  });
  return testimonials.flatMap((item) => {
    const quote = item.quote?.trim();
    const name = item.name?.trim();
    if (!quote || !name) return [];
    return [
      {
        id: item._id,
        quote,
        name,
        role: item.role?.trim() ?? "",
        project: item.project?.trim() || undefined,
        projectSlug: item.projectSlug ?? undefined,
      },
    ];
  });
}
