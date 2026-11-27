import Script from "next/script";

/**
 * Floating support button from myhappr (opens its tip drawer). The colours
 * follow the site tokens: forest button, lime text, leaf accent, paper and
 * ink inside the drawer.
 */
export function SupportWidget() {
  return (
    <Script
      src="https://myhappr.com/widget.js"
      data-username="plus234dev"
      data-color="#536228"
      data-button-color="#253224"
      data-text-color="#DCE88F"
      data-radius="9px"
      data-text="Fuel the next build!"
      data-title="Keep the builds coming!"
      data-theme="transparent"
      data-card-bg="#F8F7F1"
      data-card-text="#20261D"
      strategy="afterInteractive"
    />
  );
}
