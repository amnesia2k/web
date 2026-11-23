"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

export type GridDay = { level: number; label: string };

type Tip = { text: string; x: number; y: number };

/**
 * The contribution graph: one column per week, one row per weekday.
 * - The days sweep in, week by week, the first time it scrolls into view
 *   (skipped with reduced motion).
 * - Hovering a day shows its count and date.
 * - On narrow screens it scrolls sideways and starts at the latest week.
 * Screen readers get the yearly total from the summary instead of 371 cells.
 */
export function ContributionGrid({
  weeks,
  months,
  summary,
}: {
  weeks: (GridDay | null)[][];
  months: { week: number; label: string }[];
  summary: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    const scroller = scrollRef.current;
    const graph = graphRef.current;
    if (!scroller || !graph) return;

    // Latest week first on small screens.
    scroller.scrollLeft = scroller.scrollWidth;

    const box = graph.getBoundingClientRect();
    const inView = box.top < innerHeight && box.bottom > 0;
    if (inView || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    graph.dataset.state = "pending";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        graph.dataset.state = "shown";
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(graph);
    return () => observer.disconnect();
  }, []);

  function show(event: PointerEvent<HTMLDivElement>) {
    const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-label]");
    const wrap = wrapRef.current;
    if (!cell || !wrap) return setTip(null);
    const cellBox = cell.getBoundingClientRect();
    const wrapBox = wrap.getBoundingClientRect();
    setTip({
      text: cell.dataset.label ?? "",
      x: cellBox.left + cellBox.width / 2 - wrapBox.left,
      y: cellBox.top - wrapBox.top,
    });
  }

  return (
    <div className="gh-graph-wrap" ref={wrapRef}>
      <div className="gh-scroll" ref={scrollRef} onScroll={() => setTip(null)}>
        <div
          className="gh-graph"
          ref={graphRef}
          role="img"
          aria-label={summary}
          style={{ "--weeks": weeks.length } as React.CSSProperties}
          onPointerOver={show}
          onPointerLeave={() => setTip(null)}
        >
          {months.map((month) => (
            <span className="gh-month" key={month.week} style={{ gridColumn: month.week + 2 }} aria-hidden="true">
              {month.label}
            </span>
          ))}
          {["Mon", "Wed", "Fri"].map((day, index) => (
            <span className="gh-weekday" key={day} style={{ gridRow: index * 2 + 3 }} aria-hidden="true">
              {day}
            </span>
          ))}
          {weeks.map((week, weekIndex) =>
            week.map((day, weekday) =>
              day ? (
                <i
                  key={`${weekIndex}-${weekday}`}
                  className="gh-day"
                  data-level={day.level}
                  data-label={day.label}
                  style={{ gridColumn: weekIndex + 2, gridRow: weekday + 2, "--w": weekIndex } as React.CSSProperties}
                />
              ) : null,
            ),
          )}
        </div>
      </div>
      {tip ? (
        <p className="gh-tip" style={{ left: tip.x, top: tip.y }} aria-hidden="true">
          {tip.text}
        </p>
      ) : null}
    </div>
  );
}
