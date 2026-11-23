"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, useState } from "react";
import { setIntroPhase } from "@/lib/intro-store";

gsap.registerPlugin(useGSAP);

const SEEN_KEY = "ola-intro-seen";
const IMAGE_WAIT_MS = 1200;

let runId = 0;

/**
 * Opening intro: two dark panels split along a diagonal, with the lime "o."
 * mark on the seam. GSAP runs the choreography; the hero copy (Motion) is
 * told to come in through the intro store as the doors part.
 *
 * Whether it plays is decided before the first paint by the inline script
 * in app/layout.tsx (`<html data-intro="play">`). The overlay is in the
 * server HTML but only shown by CSS in that state, so without JavaScript,
 * on return visits, deep links and reduced motion it never appears.
 */
export function IntroDoors() {
  const scope = useRef<HTMLDivElement>(null);
  const [finished, setFinished] = useState(false);

  useGSAP(
    () => {
      const overlay = scope.current;
      const root = document.documentElement;
      const thisRun = ++runId;
      if (!overlay || root.dataset.intro !== "play") {
        setFinished(true);
        return;
      }
      // If hydration was so slow that the CSS failsafe already hid the
      // doors, don't bring them back.
      if (getComputedStyle(overlay).visibility === "hidden") {
        setIntroPhase("done");
        setFinished(true);
        return;
      }

      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}

      overlay.style.animation = "none"; // GSAP owns it now, cancel the failsafe
      // Angle of the screen's top-right to bottom-left diagonal.
      overlay.style.setProperty("--seam-angle", `${-Math.atan2(innerHeight, innerWidth)}rad`);
      root.style.overflow = "hidden";

      const portrait = document.querySelector<HTMLElement>(".hero-portrait");
      const header = document.querySelector<HTMLElement>(".site-header");
      const image = portrait?.querySelector("img");

      // Open the doors once the portrait can be painted, so it fades in
      // whole rather than half-loaded, but never wait longer than ~1.2s.
      let imageReady = !image || image.complete;
      const whenImageReady = imageReady
        ? Promise.resolve()
        : Promise.race([
            image!.decode().catch(() => undefined),
            new Promise((resolve) => setTimeout(resolve, IMAGE_WAIT_MS)),
          ]).then(() => {
            imageReady = true;
          });

      const finish = () => {
        setIntroPhase("done");
        root.style.overflow = "";
        if (portrait) gsap.set(portrait, { clearProps: "opacity,scale,transform" });
        if (header) gsap.set(header, { clearProps: "opacity,y,transform" });
        setFinished(true);
      };

      const tl = gsap.timeline({ onComplete: finish });
      if (portrait) gsap.set(portrait, { opacity: 0, scale: 1.06 });
      if (header) gsap.set(header, { opacity: 0, y: -14 });

      tl.fromTo(
        ".opening-logo",
        { scale: 0.6, opacity: 0, rotate: -12 },
        { scale: 1, opacity: 1, rotate: 0, duration: 0.5, ease: "back.out(1.8)" },
        0.1,
      )
        .fromTo(
          ".opening-seam-line",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.55, ease: "power2.inOut" },
          0.1,
        )
        .to(".opening-logo", { scale: 0, opacity: 0, rotate: 45, duration: 0.28, ease: "power2.in" }, 0.58)
        .addLabel("open", 0.72)
        .call(
          () => {
            if (imageReady) return;
            tl.pause();
            whenImageReady.then(() => tl.play());
          },
          [],
          "open-=0.01",
        )
        // The panels slide apart across the other diagonal, so the gap opens
        // along the seam.
        .to(".opening-panel-a", { xPercent: -100, yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "open")
        .to(".opening-panel-b", { xPercent: 100, yPercent: 100, duration: 0.9, ease: "power4.inOut" }, "open")
        .to(".opening-seam", { opacity: 0, duration: 0.3, ease: "power1.out" }, "open")
        .call(() => setIntroPhase("opening"), [], "open+=0.3");
      if (portrait) {
        tl.to(portrait, { opacity: 1, scale: 1, duration: 1.1, ease: "power2.out" }, "open");
      }
      if (header) {
        tl.to(header, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, "open+=0.45");
      }

      // Any interaction fast-forwards the intro instead of making people wait.
      const hurry = () => {
        tl.timeScale(4);
        if (tl.paused()) tl.play();
      };
      const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      events.forEach((type) => window.addEventListener(type, hurry, { passive: true }));

      return () => {
        events.forEach((type) => window.removeEventListener(type, hurry));
        root.style.overflow = "";
        // React runs effects twice in development; only give up on the intro
        // if this was a real unmount (no new run started right after).
        queueMicrotask(() => {
          if (runId === thisRun) setIntroPhase("done");
        });
      };
    },
    { scope },
  );

  if (finished) return null;

  return (
    <div className="opening" ref={scope} aria-hidden="true">
      <div className="opening-panel opening-panel-a" />
      <div className="opening-panel opening-panel-b" />
      <div className="opening-seam">
        <div className="opening-seam-line" />
      </div>
      <div className="opening-logo">
        o<span>.</span>
      </div>
    </div>
  );
}
