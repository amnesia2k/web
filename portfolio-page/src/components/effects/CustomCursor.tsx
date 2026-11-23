"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number };

// Over these the system cursor returns: text fields keep their caret, and
// the custom scrollbars (page + dialog) show the grab / grabbing hand.
const BLOCKED_TARGETS =
  "input, textarea, select, .custom-scrollbar, [contenteditable]:not([contenteditable='false'])";

/**
 * Trailing ring cursor for fine pointers. Pure DOM work inside an effect:
 * positions are written straight to `style.transform` every frame, so no
 * React state changes while the pointer moves.
 *
 * The cursor is a manual popover so it can live in the browser's top layer.
 * A modal <dialog> also goes there, above everything else, so whenever a
 * dialog opens the cursor is re-raised (later top-layer entries sit on top).
 */
export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!cursor || !ring || !dot) return;

    const preference = matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const root = document.documentElement;
    const pointer: Point = { x: 0, y: 0 };
    const ringPosition: Point = { x: 0, y: 0 };
    let frame = 0;
    let raisedAbove: Element | null = null;

    const showInTopLayer = () => {
      try {
        if (cursor.matches(":popover-open")) cursor.hidePopover();
        cursor.showPopover();
      } catch {
        // No Popover API: it still works as a fixed overlay, just not above dialogs.
      }
    };

    // Keep the cursor above the most recently opened modal dialog.
    const raiseAboveDialogs = () => {
      const dialogs = document.querySelectorAll("dialog[open]");
      const top = dialogs[dialogs.length - 1] ?? null;
      if (top === raisedAbove) return;
      raisedAbove = top;
      if (top) showInTopLayer();
    };
    showInTopLayer();

    const place = (part: HTMLElement, { x, y }: Point) => {
      part.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    const hide = () => {
      root.classList.remove("has-custom-cursor");
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Keep the trailing ring close enough that the dot never leaves it: the
    // ring may lag by at most its inner radius minus the dot's radius. Sizes
    // are read live because the ring grows and shrinks between modes.
    const keepDotInside = () => {
      const ringRadius = Math.min(ring.offsetWidth, ring.offsetHeight) / 2;
      const maxLag = Math.max(0, ringRadius - dot.offsetWidth / 2 - 3);
      const dx = ringPosition.x - pointer.x;
      const dy = ringPosition.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= maxLag) return;
      ringPosition.x = pointer.x + (dx / distance) * maxLag;
      ringPosition.y = pointer.y + (dy / distance) * maxLag;
    };

    const follow = () => {
      const dx = pointer.x - ringPosition.x;
      const dy = pointer.y - ringPosition.y;
      if (Math.abs(dx) + Math.abs(dy) < 0.5) {
        Object.assign(ringPosition, pointer);
        frame = 0;
      } else {
        ringPosition.x += dx * 0.24;
        ringPosition.y += dy * 0.24;
        keepDotInside();
        frame = requestAnimationFrame(follow);
      }
      place(ring, ringPosition);
    };

    const updateMode = (target: EventTarget | null) => {
      if (!(target instanceof Element) || target.closest(BLOCKED_TARGETS)) {
        hide();
        return false;
      }

      let mode = "page";
      // Anywhere on a project card (image, copy or its button) opens it.
      if (target.closest(".project-card")) mode = "project";
      else if (target.closest("a[href], button:not(:disabled)")) mode = "link";
      if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode;
      return true;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!preference.matches || event.pointerType !== "mouse") {
        hide();
        return;
      }
      if (!updateMode(event.target)) return;
      raiseAboveDialogs();

      pointer.x = event.clientX;
      pointer.y = event.clientY;
      place(dot, pointer);

      if (!root.classList.contains("has-custom-cursor")) {
        Object.assign(ringPosition, pointer);
        place(ring, ringPosition);
        root.classList.add("has-custom-cursor");
      } else {
        // Clamp right away too, so a fast flick can't open a gap for even
        // the one frame before the next animation tick.
        keepDotInside();
        place(ring, ringPosition);
      }
      if (!frame) frame = requestAnimationFrame(follow);
    };

    const onScroll = () => {
      if (root.classList.contains("has-custom-cursor")) {
        updateMode(document.elementFromPoint(pointer.x, pointer.y));
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") hide();
    };

    const passive = { passive: true } as const;
    document.addEventListener("pointermove", onPointerMove, passive);
    // Capture phase: also hears the dialog's own scrolling (scroll doesn't bubble).
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("pointerdown", onPointerDown, passive);
    root.addEventListener("pointerleave", hide);
    document.addEventListener("keydown", hide);
    window.addEventListener("blur", hide);
    preference.addEventListener("change", hide);

    return () => {
      hide();
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointerleave", hide);
      document.removeEventListener("keydown", hide);
      window.removeEventListener("blur", hide);
      preference.removeEventListener("change", hide);
    };
  }, []);

  return (
    <div className="site-cursor" aria-hidden="true" popover="manual" ref={cursorRef}>
      <div className="cursor-ring" ref={ringRef}>
        <span className="cursor-label">View project</span>
      </div>
      <div className="cursor-dot" ref={dotRef}></div>
    </div>
  );
}
