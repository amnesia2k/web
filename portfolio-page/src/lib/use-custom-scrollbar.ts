"use client";

import { useEffect, type RefObject } from "react";

const PREFERENCE = "(any-pointer: fine) and (forced-colors: none)";

type Axis = "y" | "x";

/**
 * Drives a custom scrollbar thumb (`barRef`) for either the page (no
 * `scrollerRef`) or a scrolling element such as the project dialog
 * (vertical) or its screenshot strip (`axis: "x"`).
 *
 * It only takes over on fine pointers outside forced-colors mode: it then
 * adds a class that hides the native scrollbar (`has-page-scrollbar` on
 * <html>, `has-custom-scrollbar` on an element) and shows the thumb. The
 * thumb can be dragged and, when focusable, driven with the keyboard.
 */
export function useCustomScrollbar(
  barRef: RefObject<HTMLElement | null>,
  scrollerRef?: RefObject<HTMLElement | null>,
  axis: Axis = "y",
) {
  useEffect(() => {
    const bar = barRef.current;
    const isPage = !scrollerRef;
    const scroller = isPage ? document.scrollingElement : scrollerRef.current;
    if (!bar || !(scroller instanceof HTMLElement)) return;

    const horizontal = axis === "x";
    const flag = isPage ? "has-page-scrollbar" : "has-custom-scrollbar";
    const scrollSource: Window | HTMLElement = isPage ? window : scroller;
    const preference = matchMedia(PREFERENCE);
    let scrollRange = 0;
    let thumbTravel = 0;
    let dragOffset = 0;

    const position = () => (horizontal ? scroller.scrollLeft : scroller.scrollTop);
    const scrollTo = (value: number) =>
      scroller.scrollTo(horizontal ? { left: value, behavior: "instant" } : { top: value, behavior: "instant" });

    const render = () => {
      const progress = scrollRange ? Math.min(1, Math.max(0, position() / scrollRange)) : 0;
      bar.style.setProperty("--thumb-offset", `${progress * thumbTravel}px`);
      bar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    };

    const size = () => {
      const viewport = horizontal ? scroller.clientWidth : scroller.clientHeight;
      const content = horizontal ? scroller.scrollWidth : scroller.scrollHeight;
      scrollRange = content - viewport;
      const show = preference.matches && scrollRange > 0;
      scroller.classList.toggle(flag, show);
      bar.hidden = !show;
      if (!show) return;

      const thumbSize = Math.min(viewport, Math.max(44, (viewport * viewport) / content));
      thumbTravel = viewport - thumbSize;
      bar.style.setProperty("--thumb-size", `${thumbSize}px`);
      render();
    };

    const pointerAt = (event: PointerEvent) => (horizontal ? event.clientX : event.clientY);
    const barStart = () => {
      const rect = bar.getBoundingClientRect();
      return horizontal ? rect.left : rect.top;
    };
    const trackStart = () => {
      if (isPage) return 0;
      const rect = scroller.getBoundingClientRect();
      return horizontal ? rect.left : rect.top;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      dragOffset = pointerAt(event) - barStart();
      bar.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!thumbTravel || !bar.hasPointerCapture(event.pointerId)) return;
      scrollTo(((pointerAt(event) - trackStart() - dragOffset) * scrollRange) / thumbTravel);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const current = position();
      const step = horizontal ? scroller.clientWidth : scroller.clientHeight;
      const back = horizontal ? "ArrowLeft" : "ArrowUp";
      const forward = horizontal ? "ArrowRight" : "ArrowDown";
      const targets: Record<string, number> = {
        [back]: current - 40,
        [forward]: current + 40,
        PageUp: current - step,
        PageDown: current + step,
        Home: 0,
        End: scrollRange,
      };
      if (!(event.key in targets)) return;
      event.preventDefault();
      scrollTo(targets[event.key]);
    };

    // The thumb sits beside an element scroller, not inside it, so wheel
    // input over the thumb has to be passed on (the page needs no help).
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = horizontal ? event.deltaX || event.deltaY : event.deltaY;
      scroller.scrollBy(horizontal ? { left: delta, behavior: "instant" } : { top: delta, behavior: "instant" });
    };

    bar.addEventListener("pointerdown", onPointerDown);
    if (!isPage) bar.addEventListener("wheel", onWheel, { passive: false });
    bar.addEventListener("pointermove", onPointerMove);
    bar.addEventListener("keydown", onKeyDown);
    scrollSource.addEventListener("scroll", render, { passive: true });
    window.addEventListener("resize", size);
    preference.addEventListener("change", size);
    // Content can change size (dialog preview tabs, images loading).
    const resizeObserver = new ResizeObserver(size);
    if (isPage) {
      resizeObserver.observe(document.body);
    } else {
      resizeObserver.observe(scroller);
      for (const child of scroller.children) resizeObserver.observe(child);
    }
    size();

    return () => {
      bar.removeEventListener("pointerdown", onPointerDown);
      bar.removeEventListener("wheel", onWheel);
      bar.removeEventListener("pointermove", onPointerMove);
      bar.removeEventListener("keydown", onKeyDown);
      scrollSource.removeEventListener("scroll", render);
      window.removeEventListener("resize", size);
      preference.removeEventListener("change", size);
      resizeObserver.disconnect();
      scroller.classList.remove(flag);
    };
  }, [barRef, scrollerRef, axis]);
}
