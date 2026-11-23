import Link from "next/link";
import { navigation } from "@/content/site";

type SiteHeaderProps = {
  /** `home` sits over the dark hero; `page` is for standalone pages. */
  variant?: "home" | "page";
};

export function SiteHeader({ variant = "home" }: SiteHeaderProps) {
  const onHome = variant === "home";

  return (
    <header className={onHome ? "site-header" : "site-header site-header-page"}>
      <div className="shell header-inner">
        {onHome ? (
          <a className="wordmark" href="#top" aria-label="Ola, home">
            <Wordmark />
          </a>
        ) : (
          <Link className="wordmark" href="/" aria-label="Ola, home">
            <Wordmark />
          </Link>
        )}
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) =>
            onHome ? (
              <a key={item.hash} href={`#${item.hash}`}>
                {item.label}
              </a>
            ) : (
              <Link key={item.hash} href={`/#${item.hash}`}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}

function Wordmark() {
  return (
    <>
      <span className="logo-mark" aria-hidden="true">
        o<span>.</span>
      </span>{" "}
      ola<span className="wordmark-period">.</span>
    </>
  );
}
