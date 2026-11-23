"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCustomScrollbar } from "@/lib/use-custom-scrollbar";
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";

const CLOSE_TRANSITION_MS = 320;

// Next ignores popstate for history entries it didn't create (native
// `#hash` jumps), so Back onto one of those never updates usePathname().
// Reading the real location keeps the dialog in sync with the address bar.
function subscribeToHistory(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}
const getBrowserPathname = () => window.location.pathname;

/**
 * Native <dialog> shell for the intercepted `/work/[slug]` route.
 *
 * The dialog is open exactly while the URL is `href`. Closing it (Esc, the
 * × button, or a backdrop click) plays the exit transition and then goes
 * back in history. Any other URL change (browser Back, a hash entry Next
 * doesn't own) closes it too, because Next may keep the slot rendered.
 */
export function ProjectModal({
  href,
  titleId,
  children,
}: {
  href: string;
  titleId: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const routerPathname = usePathname();
  const browserPathname = useSyncExternalStore(subscribeToHistory, getBrowserPathname, () => href);
  const isCurrent = routerPathname === href && browserPathname === href;
  const dialogRef = useRef<HTMLDialogElement>(null);
  // The dialog scrolls an inner wrapper so the custom scrollbar can sit
  // beside it (a native scrollbar always shows the system cursor).
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollbarRef = useRef<HTMLDivElement>(null);
  useCustomScrollbar(scrollbarRef, scrollRef);
  const closeTimer = useRef<number | undefined>(undefined);
  /** False while the route is hidden or gone, so closing doesn't navigate. */
  const active = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isCurrent) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    active.current = true;
    if (!dialog.open) dialog.showModal();
    if (scrollRef.current) scrollRef.current.scrollTop = 0;

    return () => {
      // Runs whenever the URL moves away (or the route is hidden by
      // React <Activity>). Without this the dialog could stay [open] and
      // keep the page scroll-locked.
      active.current = false;
      window.clearTimeout(closeTimer.current);
      if (dialog.open) dialog.close();
      if (!opener?.isConnected) return;
      opener.focus({ preventScroll: true });
      // Going back onto a `#hash` entry can reset focus to <body> after
      // this runs; put it back on the control that opened the dialog.
      requestAnimationFrame(() => {
        if (document.activeElement === document.body && opener.isConnected) {
          opener.focus({ preventScroll: true });
        }
      });
    };
  }, [isCurrent]);

  function handleClose(event: SyntheticEvent<HTMLDialogElement>) {
    // `close` fires asynchronously. If the effect closed and then reopened
    // the dialog (React runs effects twice in dev, or the effect re-ran),
    // the event arrives while it is open again: it's stale, so ignore it.
    if (!active.current || event.currentTarget.open) return;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(
      () => router.back(),
      reducedMotion ? 0 : CLOSE_TRANSITION_MS,
    );
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    const dialog = event.currentTarget;
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    const outside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;
    if (outside) dialog.close();
  }

  return (
    // Backdrop clicks are a pointer convenience; Esc and the close button
    // cover keyboard users.
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={handleBackdropClick}
    >
      <div className="dialog-scroll" ref={scrollRef}>
        {children}
      </div>
      <div className="dialog-scrollbar custom-scrollbar" ref={scrollbarRef} aria-hidden="true" hidden />
    </dialog>
  );
}
