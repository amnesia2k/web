import { site } from "@/content/site";
import { CopyrightYear } from "./CopyrightYear";

/** The build year, cached so the footer stays part of the static shell. */
async function buildYear() {
  "use cache";
  return new Date().getFullYear();
}

/**
 * The closing of the page: a slim copyright bar with a giant outlined
 * wordmark behind it, standing on the bottom edge of the page. On the home page it sits inside the contact section, so contact,
 * wordmark and footer share one screen.
 */
export async function SiteFooter() {
  const year = await buildYear();

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-bottom">
          <p>
            © <CopyrightYear initial={year} /> {site.name}.<span className="footer-rights"> All rights reserved.</span>
          </p>
          <p className="footer-muted">{site.role} · Web · Server · Mobile</p>
        </div>
        <p className="footer-wordmark" aria-hidden="true">
          ola<span>.</span>
        </p>
      </div>
    </footer>
  );
}
