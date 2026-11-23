import { Fragment } from "react";

const TOKEN = /(~[^~]+~|==[^=]+==)/;

/**
 * Renders copy with two light accents written straight into the string:
 * `~words~` get a hand-drawn squiggle underneath, `==words==` get a marker
 * highlight. Everything else is plain text. Example:
 * "Things I’ve ~built and shipped~ … ==dropped connection==."
 */
export function Rich({ text }: { text: string }) {
  return text.split(TOKEN).map((part, index) => {
    if (part.startsWith("~") && part.endsWith("~") && part.length > 2) {
      return (
        <span className="squiggle" key={index}>
          {part.slice(1, -1)}
        </span>
      );
    }
    if (part.startsWith("==") && part.endsWith("==") && part.length > 4) {
      return (
        <mark className="marker" key={index}>
          {part.slice(2, -2)}
        </mark>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

/** The same copy without the accent markers, for metadata or aria labels. */
export function plain(text: string) {
  return text.replace(/~([^~]+)~/g, "$1").replace(/==([^=]+)==/g, "$1");
}
