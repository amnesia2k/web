"use client";

import { AnimatePresence, m, type PanInfo } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import type { Project } from "@/content/types";
import { projectHref } from "@/lib/routes";
import { slideCopy, slideItem, slideVisual } from "@/lib/motion";
import { ProjectCover } from "./ProjectCover";
import { ProjectLabels } from "./ProjectLabels";
import { matchesFilter, useWorkFilter } from "./WorkFilterContext";

const SWIPE_DISTANCE = 60;

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Work section showcase: one project at a time, its visual beside a short
 * summary (the description excerpt; the dialog has it all).
 * Arrows, the numbered pager, arrow keys and a touch swipe move between
 * the projects the filter allows. Clicking anywhere on the slide opens the
 * project dialog.
 */
export function WorkShowcase({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const { filter, activeSlug, setActiveSlug } = useWorkFilter();
  const [direction, setDirection] = useState(1);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const swiped = useRef(false);
  // A swipe that starts on the tech chips scrolls them; it should not change slides.
  const panInChips = useRef(false);

  const visible = projects.filter((project) =>
    matchesFilter(
      project.domains.map((domain) => domain.slug),
      filter,
    ),
  );
  const found = visible.findIndex((project) => project.slug === activeSlug);
  const index = Math.max(0, found);
  const project = visible[index];
  const count = visible.length;

  // Old links such as /#quickli used to point at a project card.
  useEffect(() => {
    const slug = window.location.hash.slice(1);
    if (projects.some((item) => item.slug === slug)) setActiveSlug(slug);
  }, [projects, setActiveSlug]);

  if (!project) return null;
  const href = projectHref(project.slug);

  function show(next: number) {
    if (count < 2) return;
    const target = (next + count) % count;
    setDirection(next > index ? 1 : -1);
    setActiveSlug(visible[target].slug);
  }

  function handleSlideClick(event: MouseEvent<HTMLElement>) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (!(event.target instanceof Element) || event.target.closest("button, a")) return;
    if (window.getSelection()?.isCollapsed === false) return;
    linkRef.current?.focus({ preventScroll: true });
    router.push(href, { scroll: false });
  }

  function handlePanEnd(event: PointerEvent, info: PanInfo) {
    // Swipes are for touch; a mouse drag is more likely a text selection.
    if (event.pointerType === "mouse" || panInChips.current) return;
    const { x, y } = info.offset;
    if (Math.abs(x) < SWIPE_DISTANCE || Math.abs(x) < Math.abs(y)) return;
    swiped.current = true;
    show(index + (x < 0 ? 1 : -1));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(index + (event.key === "ArrowRight" ? 1 : -1));
  }

  return (
    <div className="showcase" role="region" aria-roledescription="carousel" aria-label="Selected projects">
      <div className="showcase-stage">
        <AnimatePresence initial={false} custom={direction}>
          {/* The title link is the keyboard control; the slide click is a
              pointer shortcut, so it needs no key handler of its own. */}
          <m.article
            key={project.slug}
            className="project-card showcase-slide"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}: ${project.title}`}
            custom={direction}
            initial="hidden"
            animate="shown"
            exit="exit"
            onClick={handleSlideClick}
            onPointerDown={(event) => {
              panInChips.current =
                event.target instanceof Element && event.target.closest(".project-tech") !== null;
            }}
            onPanEnd={handlePanEnd}
          >
            <m.div className="showcase-visual" variants={slideVisual} custom={direction}>
              <ProjectCover project={project} />
            </m.div>
            <m.div className="showcase-copy" variants={slideCopy}>
              <m.div variants={slideItem} custom={direction}>
                <ProjectLabels project={project} />
              </m.div>
              {/* The title is the keyboard control; pointer users can click
                  anywhere on the slide (the cursor says "View project"). */}
              <m.h3 variants={slideItem} custom={direction}>
                <Link
                  ref={linkRef}
                  href={href}
                  scroll={false}
                  className="showcase-title-link"
                  aria-label={`${project.title.replace("&", "and")}: view project details`}
                >
                  {project.title}
                </Link>
              </m.h3>
              <m.p className="showcase-about" variants={slideItem} custom={direction}>
                {project.excerpt}
              </m.p>
              {project.stack?.length ? (
                <m.ul
                  className="project-tech"
                  aria-label="Tech stack"
                  variants={slideItem}
                  custom={direction}
                >
                  {project.stack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </m.ul>
              ) : null}
            </m.div>
          </m.article>
        </AnimatePresence>
      </div>

      {count > 1 ? (
        <div className="showcase-controls" onKeyDown={handleKeyDown}>
          <div className="showcase-arrows">
            <button type="button" aria-label="Previous project" onClick={() => show(index - 1)}>
              <Arrow />
            </button>
            <button type="button" aria-label="Next project" onClick={() => show(index + 1)}>
              <Arrow />
            </button>
          </div>
          <ol className="showcase-pager" aria-label="Projects">
            {visible.map((item, itemIndex) => (
              <li key={item.slug}>
                <button
                  type="button"
                  aria-label={item.title.replace("&", "and")}
                  aria-current={itemIndex === index || undefined}
                  onClick={() => show(itemIndex)}
                >
                  <span aria-hidden="true">{pad(itemIndex + 1)}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="showcase-count" aria-live="polite">
            <span className="sr-only">Showing project </span>
            {pad(index + 1)}
            <span aria-hidden="true"> / </span>
            <span className="sr-only"> of </span>
            {pad(count)}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
