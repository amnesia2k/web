import { defineQuery } from "next-sanity";

/**
 * Every GROQ query the site runs. TypeGen (run from portfolio-studio)
 * reads this file and writes the result types to `src/sanity/types.ts`.
 *
 * Image projections are written out in full rather than spliced from a
 * shared string, because TypeGen can only type queries it can read as
 * literals.
 */

/** The Introduction singleton (fixed document ID "intro"). */
export const INTRO_QUERY = defineQuery(`
  *[_id == "intro"][0]{
    location,
    statement,
    body
  }
`);

/**
 * All projects in display order, with everything the showcase, the details
 * view and the project page need. A portfolio has few projects, so one
 * query (and one cache entry) serves every page.
 */
export const PROJECTS_QUERY = defineQuery(`
  *[_type == "project" && defined(slug.current)] | order(order asc, _createdAt asc){
    _id,
    title,
    "slug": slug.current,
    description,
    role,
    "domains": domains[]->{ title, "slug": slug.current },
    cardColor{ mode, preset, background, pattern },
    mainImage{
      alt,
      "image": asset{
        crop,
        hotspot,
        "asset": asset->{ _id, metadata{ lqip, dimensions{ width, height } } }
      }
    },
    gallery[]{
      _key,
      alt,
      "image": asset{
        crop,
        hotspot,
        "asset": asset->{ _id, metadata{ lqip, dimensions{ width, height } } }
      }
    },
    stack,
    links[]{ label, url }
  }
`);

/** Project slugs only, for the 404 check in proxy.ts. */
export const PROJECT_SLUGS_QUERY = defineQuery(`
  *[_type == "project" && defined(slug.current)].slug.current
`);

/** Work filters that at least one project uses, in display order. */
export const DOMAINS_QUERY = defineQuery(`
  *[_type == "domain" && defined(slug.current) && count(*[_type == "project" && references(^._id)]) > 0]
    | order(order asc, title asc){
    title,
    "slug": slug.current
  }
`);

/** Testimonials in display order, with the related project's name. */
export const TESTIMONIALS_QUERY = defineQuery(`
  *[_type == "testimonial"] | order(order asc, _createdAt asc){
    _id,
    quote,
    name,
    role,
    "project": project->title,
    "projectSlug": project->slug.current
  }
`);
