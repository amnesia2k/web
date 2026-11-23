# Plan: full testimonials ("Read full testimonial")

**Status:** planned, not started
**Why:** Some testimonials are too long to show in the large quote type. The VocIntervue CEO's note is three paragraphs, and the Quote field allows at most 280 characters. The section shows a short highlight. Visitors who want more can open the full message.

## Outcome

- The **Quote** field stays as the short highlight: one to three sentences, max 280 characters, shown large. It is chosen by hand, not cut off automatically.
- A new optional **Full testimonial** field holds the whole message, with paragraph breaks kept.
- On the site, a testimonial with a full version gets a small **"Read full testimonial →"** link under the name. It opens a dialog with the full text, name, role and project.
- Testimonials without a full version look and behave as they do now.

## 1. Studio: `portfolio-studio/schemaTypes/documents/testimonial.ts`

Add a field after `quote`:

```ts
defineField({
  name: 'fullQuote',
  title: 'Full testimonial',
  type: 'text',
  rows: 10,
  description:
    'Optional. The complete message, without quotation marks. When filled in, visitors see a “Read full testimonial” link that opens it in a dialog. Keep the Quote above as the short highlight. Blank lines become paragraph breaks.',
  validation: (rule) => rule.max(3000),
}),
```

- Update the `quote` description to say it is the highlight, and that a longer message goes in **Full testimonial**.
- Optional: add a warning (not an error) when `fullQuote` is the same as `quote`, because then the link adds nothing.

## 2. Query and types: `portfolio-page`

- In `src/sanity/queries/index.ts`, add `fullQuote` to the `TESTIMONIALS_QUERY` projection.
- Regenerate the types from `portfolio-studio` with `bun run typegen`. This updates `portfolio-page/src/sanity/types.ts`.
- In `src/content/types.ts`, add `fullQuote?: string` to `Testimonial`.
- In `src/sanity/data/content.ts` (`getTestimonials`):
  - trim `fullQuote`;
  - set it only when it is non-empty and different from `quote`;
  - otherwise leave it `undefined`.

## 3. Website: `src/components/sections/Testimonials.tsx`

- In `Quote`, render a button after the `figcaption` when `testimonial.fullQuote` is set:
  - text **"Read full testimonial →"**;
  - styled as a quiet text link, matching the section's eyebrow/caption style.
- Add a `TestimonialDialog` component, for example `src/components/sections/TestimonialDialog.tsx`:
  - Reuse the native `<dialog>` + `showModal()` pattern from `src/components/work/ProjectModal.tsx`. That pattern gives Esc to close, focus trapping, `::backdrop` and focus returning to the trigger.
  - Content:
    - the project eyebrow, if any;
    - the full text split on blank lines into `<p>` elements (or `white-space: pre-line`);
    - the name and role;
    - a close button.
  - Use a readable body size, not the giant quote size. The width should be comfortable to read, about 60–70ch.
  - Animate in with the same `motion` easing used elsewhere, and respect reduced motion.
- **Before hydration / without JS:** every quote is visible and the dialog can't open. In that state, use a `<details>` "Read full testimonial" disclosure instead of the button, so the full text is still reachable.
- **Switching testimonials:** close the dialog if the active testimonial changes, for example after a live content update.

## 4. Styles: `src/styles/` (testimonials section CSS)

- Add `.testimonial-more`, the link button: underline offset, hover and focus-visible states.
- Add `.testimonial-dialog`:
  - panel, backdrop, max-height with internal scroll;
  - mobile full-width sheet with a 16px gutter.

## 5. Check

- [ ] `bun run lint` and `bun run build` pass.
- [ ] A testimonial without `fullQuote` shows no link.
- [ ] With `fullQuote`:
  - [ ] the link opens the dialog;
  - [ ] Esc and the close button close it;
  - [ ] focus returns to the link;
  - [ ] the page behind doesn't scroll.
- [ ] Screen reader: the dialog has a label (for example "Full testimonial from {name}") and the text is read in order.
- [ ] Phone width: no horizontal scroll, and long text scrolls inside the dialog.
- [ ] Publishing a change in Studio updates the dialog content (SanityLive plus webhook).

## Content to use (VocIntervue)

**Quote** (the highlight, about 190 characters; get the author's OK on the trimmed wording first):

> Highly diligent, detail-oriented and committed to quality. He turns requirements into well-executed features, builds with security in mind, and is someone I would gladly recommend to any team.

**Full testimonial:**

> He is highly diligent, detail-oriented, and committed to delivering quality work. He listens carefully to feedback, responds promptly, and translates requirements into well-executed features with impressive expertise. Every task assigned to him was handled professionally and delivered to a high standard.
>
> Beyond his technical abilities, he is dependable and always willing to step in to troubleshoot and resolve issues whenever they arise. He also demonstrates a strong understanding of security, ensuring that the endpoints and AI solutions he develops are built with security in mind.
>
> I genuinely appreciate his work ethic, technical competence, responsiveness, and commitment to excellence. He is someone I would gladly recommend to any team looking for a reliable and skilled developer.
