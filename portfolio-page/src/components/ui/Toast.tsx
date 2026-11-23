"use client";

import { Toaster as SonnerToaster, toast } from "sonner";

type Tone = "loading" | "success" | "error";

type Notice = {
  tone: Tone;
  title: string;
  description?: string;
  /** Reuse an id to turn one toast into the next (sending → sent). */
  id?: string;
  /** ms; loading toasts stay until replaced. */
  duration?: number;
};

const DURATION: Record<Tone, number> = { loading: Infinity, success: 6500, error: 9000 };

/**
 * Site toasts, built on Sonner but drawn entirely by us (toast.custom):
 * a paper card like the others on the page, a droplet badge in leaf green (the
 * mobile-menu close shape), a display-font title with the accent period,
 * and a thin bar that counts down the time left. Styles: styles/toast.css.
 */
export function notify({ tone, title, description, id, duration = DURATION[tone] }: Notice) {
  return toast.custom(
    (toastId) => (
      <div className="ola-toast" data-tone={tone} style={{ "--toast-duration": `${duration}ms` } as React.CSSProperties}>
        <span className="ola-toast-badge" key={tone} aria-hidden="true">
          <ToneIcon tone={tone} />
        </span>
        <div className="ola-toast-body">
          <p className="ola-toast-title">
            {title}
            <span className="ola-toast-period">.</span>
          </p>
          {description ? <p className="ola-toast-text">{description}</p> : null}
        </div>
        {tone !== "loading" ? (
          <button type="button" className="ola-toast-close" aria-label="Dismiss" onClick={() => toast.dismiss(toastId)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        ) : null}
        {Number.isFinite(duration) ? <span className="ola-toast-timer" aria-hidden="true" /> : null}
      </div>
    ),
    { id, duration },
  );
}

function ToneIcon({ tone }: { tone: Tone }) {
  if (tone === "loading") return <span className="ola-toast-spinner" />;
  return (
    <svg viewBox="0 0 16 16">
      {tone === "success" ? <path d="M3.5 8.5l3 3 6-7" /> : <path d="M8 3.5v5.5M8 12.2v.3" />}
    </svg>
  );
}

/** Mounted once in the root layout. */
export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      offset={24}
      mobileOffset={16}
      gap={10}
      visibleToasts={3}
      containerAriaLabel="Notifications"
      toastOptions={{ unstyled: true, className: "ola-toast-item" }}
    />
  );
}
