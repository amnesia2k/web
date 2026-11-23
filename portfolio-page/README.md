# portfolio-page

Olatilewa Olatoye's portfolio, migrated from the static HTML/CSS/JS site to
Next.js 16 (App Router, Cache Components, React Compiler, Tailwind v4, bun).

```bash
bun install
bun dev          # http://localhost:3000
bun run build && bun run start
bun run lint
```

Copy `.env.example` to `.env.local` and fill it in to make the contact form
send email (Sendliberty). Without it the form answers "Email delivery is pending
setup."

## Structure

```
src/
  app/
    layout.tsx                 fonts, metadata, effects, @modal slot
    page.tsx                   home: composes the sections
    work/[slug]/page.tsx       full project page (direct visits, shared links)
    @modal/(.)work/[slug]/     same route intercepted as a dialog over home
    @modal/default.tsx         empty slot when no project is open
    actions/contact.ts         contact Server Action (zod + Sendliberty + honeypot)
    opengraph-image.tsx, robots.ts, sitemap.ts, icon.png, not-found.tsx
  proxy.ts                     real 404 status for unknown /work/<slug>
  components/
    layout/   SiteHeader, SiteFooter
    sections/ Hero, Intro, Work, Build, About, Testimonials, Contact(+Form)
    work/     WorkShowcase (one project at a time), filter (context),
              ProjectCover, ScreenGallery (tabs per front),
              ProjectDetails (shared by dialog + page), ProjectModal
    effects/  CustomCursor, PageScrollbar, BackToTop
  content/    all copy and project data, typed (see types.ts)
  styles/     the original stylesheet split by section, in cascade order
  fonts/      URW Gothic Demi (woff2 for the site, otf for OG images) + license
  assets/     portrait and project screenshots (static imports)
```

## How it works

- **Server Components by default.** Only the filter, showcase, dialog, screen
  gallery, testimonials, contact form and the three effects ship JavaScript.
- **Project dialogs are routes.** Clicking a showcase slide soft-navigates to
  `/work/<slug>`, which `@modal/(.)work/[slug]` intercepts and shows in a
  native `<dialog>`. Closing goes back in history. Refreshing or opening the
  link directly renders the full page. `ProjectModal` keeps the dialog in
  sync with the real URL, because Next keeps visited routes mounted and
  ignores history entries made by plain `#hash` links.
- **Styles.** Tailwind is imported without Preflight; `styles/base.css`
  carries the original reset. Design tokens are exposed to Tailwind via
  `@theme` (`bg-paper`, `text-leaf`, `font-display`, ...) for new work.
- **Progressive enhancement.** Without JavaScript all content is visible,
  project links open the full project pages, and the contact form still
  submits (Server Action).
- **Indexing.** Production on Vercel (`VERCEL_ENV=production`) or
  `SITE_INDEXABLE=true` is indexed; everything else is `noindex` with a
  disallow-all robots.txt, matching the old site.

## Animations

- **Opening (GSAP):** `components/intro/IntroDoors.tsx` + `styles/opening.css`.
  Two dark panels split on the screen's diagonal with the lime "o." on the
  seam (~1.8s). Plays on the home page, once per browser session, never with
  reduced motion or a `#hash` deep link; any click, key or scroll
  fast-forwards it. The decision is made before the first paint by the inline
  script in `app/layout.tsx` (`<html data-intro="play" | "skip" | "done">`).
  A CSS failsafe hides the doors after 5s if JavaScript never runs.
- **Hero (Motion):** `components/motion/HeroItem.tsx` springs the hero copy in
  as the doors open, signalled through `lib/intro-store.ts`.
- **Sections (Motion):** wrap content in `RevealGroup`, mark children with
  `RevealItem` (`components/motion/Reveal.tsx`). Timings and variants live
  in `lib/motion.ts`. The `<noscript>` style in the layout keeps everything
  visible without JavaScript.
- **One owner per element:** GSAP only touches the intro overlay, the hero
  portrait and the header; Motion owns everything else. Dialog and marquee
  animations stay in CSS (`styles/motion.css`).
- **Dev note:** after adding a new CSS file under `styles/`, the dev server
  may not pick it up until `globals.css` changes or the server restarts.

## Moving content to Sanity later

Everything under `src/content` is plain typed data shaped like Sanity
documents (`Project`, `Capability`, `Testimonial`). To switch, replace the
exports with GROQ queries that return the same types; images will need
`next/image` with the Sanity CDN loader instead of static imports. The
testimonials are still placeholders.
