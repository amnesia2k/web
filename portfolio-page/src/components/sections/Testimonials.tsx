"use client";

import { AnimatePresence, m } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { ProjectCover } from "@/components/work/ProjectCover";
import type { Project, Testimonial } from "@/content/types";
import { easeOut } from "@/lib/motion";
import { projectHref } from "@/lib/routes";
import { useHydrated } from "@/lib/use-hydrated";
import { ScrollCue } from "@/components/ui/ScrollCue";

/** Size bucket for the quote type: longer quotes get smaller text (see testimonials.css). */
function quoteLength(quote: string) {
  if (quote.length > 200) return "long";
  if (quote.length > 110) return "medium";
  return "short";
}

function initials(name: string) {
  const parts = name.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return letters.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

const pad = (n: number) => String(n).padStart(2, "0");

/** One testimonial: the quote and person on the left, the project they're talking about on the right. */
function Slide({ testimonial, project }: { testimonial: Testimonial; project?: Project }) {
  return (
    <>
      <figure className="testimonial-quote">
        <span className="testimonial-mark" aria-hidden="true">
          “
        </span>
        <blockquote data-length={quoteLength(testimonial.quote)}>
          <p>{testimonial.quote}</p>
        </blockquote>
        <figcaption className="testimonial-person">
          <span className="testimonial-avatar" aria-hidden="true">
            {initials(testimonial.name)}
          </span>
          <span>
            <strong>{testimonial.name}</strong>
            {testimonial.role ? <span>{testimonial.role}</span> : null}
          </span>
        </figcaption>
      </figure>
      {project ? (
        <Link className="testimonial-context" href={projectHref(project.slug)}>
          <ProjectCover project={project} />
          <span className="testimonial-context-label">
            <span className="eyebrow">On the project</span>
            <span className="testimonial-context-title">
              {project.title} <span aria-hidden="true">→</span>
            </span>
          </span>
        </Link>
      ) : (
        <div className="testimonial-context testimonial-context-plain" aria-hidden="true">
          <span>“</span>
        </div>
      )}
    </>
  );
}

export function Testimonials({
  testimonials,
  projects,
}: {
  testimonials: Testimonial[];
  projects: Project[];
}) {
  const hydrated = useHydrated();
  const [selected, setActive] = useState(0);
  // Live content updates can remove a testimonial while it's on show.
  const active = Math.min(selected, testimonials.length - 1);
  const [status, setStatus] = useState("");
  // Without JavaScript every quote stays visible, as on the old site.
  const switchable = hydrated && testimonials.length > 1;
  const projectFor = (testimonial: Testimonial) =>
    testimonial.projectSlug
      ? projects.find((project) => project.slug === testimonial.projectSlug)
      : undefined;

  const go = (index: number) => {
    const next = (index + testimonials.length) % testimonials.length;
    if (next === active) return;
    setActive(next);
    setStatus(`Showing testimonial ${next + 1} of ${testimonials.length}.`);
  };

  return (
    <section
      className="portfolio-section testimonials-section"
      id="testimonials"
      aria-labelledby="testimonials-title"
    >
      <div className="shell">
        <h2 className="eyebrow section-kicker" id="testimonials-title">
          Testimonials
        </h2>
        <RevealGroup className="testimonial-layout" interval={0.12}>
          <RevealItem className="testimonial-slides" id="testimonial-slides">
            {switchable ? (
              <div className="testimonial-stage">
                {/* Invisible copies of every slide share one grid cell, so the
                    stage is always as tall as the longest testimonial and the
                    controls below never move when switching. */}
                {testimonials.map((testimonial) => (
                  <div className="testimonial-slide testimonial-sizer" key={testimonial.id} aria-hidden inert>
                    <Slide testimonial={testimonial} project={projectFor(testimonial)} />
                  </div>
                ))}
                {/* One testimonial at a time: the old one fades up and out,
                    then the new one rises in. */}
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    className="testimonial-slide"
                    key={testimonials[active].id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: easeOut } }}
                    exit={{ opacity: 0, y: -10, transition: { duration: 0.2, ease: "easeIn" } }}
                  >
                    <Slide
                      testimonial={testimonials[active]}
                      project={projectFor(testimonials[active])}
                    />
                  </m.div>
                </AnimatePresence>
              </div>
            ) : (
              // Before hydration / without JavaScript every testimonial is shown.
              testimonials.map((testimonial) => (
                <div className="testimonial-slide" key={testimonial.id}>
                  <Slide testimonial={testimonial} project={projectFor(testimonial)} />
                </div>
              ))
            )}
          </RevealItem>
          <RevealItem className="testimonial-controls" hidden={!switchable}>
            <p className="testimonial-count" aria-hidden="true">
              <strong>{pad(active + 1)}</strong> / {pad(testimonials.length)}
            </p>
            <div className="testimonial-dots" role="group" aria-label="Choose a testimonial">
              {testimonials.map((testimonial, index) => (
                <button
                  key={testimonial.id}
                  type="button"
                  aria-label={`Show testimonial ${index + 1}`}
                  aria-controls="testimonial-slides"
                  aria-pressed={index === active}
                  onClick={() => go(index)}
                >
                  {pad(index + 1)}
                </button>
              ))}
            </div>
            <div className="testimonial-arrows">
              <button
                type="button"
                aria-label="Previous testimonial"
                aria-controls="testimonial-slides"
                onClick={() => go(active - 1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                aria-controls="testimonial-slides"
                onClick={() => go(active + 1)}
              >
                →
              </button>
            </div>
          </RevealItem>
          <p className="sr-only" id="testimonial-status" role="status">
            {status}
          </p>
        </RevealGroup>
      </div>
      <ScrollCue />
    </section>
  );
}
