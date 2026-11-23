"use client";

import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import type { Testimonial } from "@/content/types";
import { easeOut } from "@/lib/motion";
import { useHydrated } from "@/lib/use-hydrated";
import { ScrollCue } from "@/components/ui/ScrollCue";

function Quote({ testimonial }: { testimonial: Testimonial }) {
  return (
    <>
      {testimonial.project ? <p className="eyebrow testimonial-project">{testimonial.project}</p> : null}
      <blockquote>
        <p>{testimonial.quote}</p>
      </blockquote>
      <figcaption>
        <strong>{testimonial.name}</strong>
        {testimonial.role ? <span>{testimonial.role}</span> : null}
      </figcaption>
    </>
  );
}

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const hydrated = useHydrated();
  const [selected, setActive] = useState(0);
  // Live content updates can remove a testimonial while it's on show.
  const active = Math.min(selected, testimonials.length - 1);
  const [status, setStatus] = useState("");
  // Without JavaScript every quote stays visible, as on the old site.
  const switchable = hydrated && testimonials.length > 1;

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
          <RevealItem className="testimonial-quotes" id="testimonial-quotes">
            {switchable ? (
              // One quote at a time: the old one fades up and out, then the
              // new one rises in.
              <AnimatePresence mode="wait" initial={false}>
                <m.figure
                  className="testimonial-quote"
                  key={testimonials[active].id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: easeOut } }}
                  exit={{ opacity: 0, y: -10, transition: { duration: 0.2, ease: "easeIn" } }}
                >
                  <Quote testimonial={testimonials[active]} />
                </m.figure>
              </AnimatePresence>
            ) : (
              // Before hydration / without JavaScript every quote is shown.
              testimonials.map((testimonial) => (
                <figure className="testimonial-quote" key={testimonial.id}>
                  <Quote testimonial={testimonial} />
                </figure>
              ))
            )}
          </RevealItem>
          <RevealItem
            className="testimonial-controls"
            role="group"
            aria-label="Choose a testimonial"
            hidden={!switchable}
          >
            {testimonials.map((testimonial, index) => (
              <button
                key={testimonial.id}
                type="button"
                aria-label={`Show testimonial ${index + 1}`}
                aria-controls="testimonial-quotes"
                aria-pressed={index === active}
                onClick={() => {
                  if (index === active) return;
                  setActive(index);
                  setStatus(`Showing testimonial ${index + 1} of ${testimonials.length}.`);
                }}
              >
                {String(index + 1).padStart(2, "0")}
              </button>
            ))}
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
