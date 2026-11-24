/**
 * Content types used by the components.
 *
 * Projects, work filters, testimonials and the introduction come from
 * Sanity; the mappers in `src/sanity/data` turn query results into these
 * shapes, so components never see raw Sanity data. Section copy, social
 * links and capabilities stay in code (`src/content`).
 */

/** An image ready for <SanityImage>: cropped URL, intrinsic size and blur preview. */
export type ImageAsset = {
  src: string;
  width: number;
  height: number;
  alt: string;
  blurDataURL?: string;
};

/** A Work filter, such as Web or Mobile. */
export type Domain = {
  slug: string;
  title: string;
};

export type ProjectRole = "Fullstack" | "Frontend" | "Backend" | "Mobile" | "Tooling";

export type CardColorPreset = "sage" | "peach" | "mint" | "sand";

/** The box behind a project's main image: a designed preset or any CSS colour. */
export type CardColor =
  | { kind: "preset"; preset: CardColorPreset }
  | { kind: "custom"; background: string; pattern?: string };

export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  slug: string;
  title: string;
  /** Full description, shown in the details view. */
  description: string;
  /** The description cut to a sentence or word boundary, for previews and metadata. */
  excerpt: string;
  role: ProjectRole;
  domains: Domain[];
  cardColor: CardColor;
  mainImage: ImageAsset;
  gallery: ImageAsset[];
  stack: string[];
  links: ProjectLink[];
};

export type Intro = {
  location: string;
  statement: string;
  body: string;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  /** Title of the related project, shown above the quote. */
  project?: string;
  /** Slug of the related project, used to show its cover beside the quote. */
  projectSlug?: string;
};

export type Capability = {
  id: string;
  title: string;
  body: string;
  deliverables: string[];
  link: { label: string; projectSlug: string };
};

export type SocialLink = {
  label: string;
  href: string;
  icon: "github" | "linkedin" | "x";
};
