"use client";

import { useRef } from "react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import type { SocialLink } from "@/content/types";

type MenuLink = { label: string; href: string };

/**
 * Phone navigation: a "Menu" button that opens the links in a full-screen
 * modal <dialog>. The native dialog traps focus, closes on Escape and
 * returns focus to the button; picking a link closes it and follows the
 * link as usual. Hidden on wider screens, where the inline nav shows.
 */
export function MobileMenu({ links, socials }: { links: MenuLink[]; socials: SocialLink[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        className="menu-toggle"
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        onClick={() => dialogRef.current?.showModal()}
      >
        Menu
        <span className="menu-toggle-icon" aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        id="mobile-menu"
        className="mobile-menu"
        aria-label="Menu"
        // A tap on the backdrop area (the dialog itself, not its content) closes it.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="mobile-menu-inner">
          <div className="mobile-menu-top">
            <span className="eyebrow">Menu</span>
            <button type="button" className="mobile-menu-close" onClick={close} aria-label="Close menu">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label="Main navigation">
            <ol className="mobile-menu-links">
              {links.map((link, index) => (
                <li key={link.href}>
                  <a href={link.href} onClick={close}>
                    <span className="mobile-menu-index">{String(index + 1).padStart(2, "0")}</span>
                    {link.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <ul className="mobile-menu-socials" aria-label="Social profiles">
            {socials.map((social) => (
              <li key={social.href}>
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  <SocialIcon icon={social.icon} />
                  {social.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
