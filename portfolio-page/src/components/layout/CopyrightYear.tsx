"use client";

import { useEffect, useState } from "react";

/**
 * The copyright year. The server renders the year the page was built (so it
 * is in the HTML without JavaScript); the browser then swaps in the current
 * year, so a page cached across New Year never shows a stale one.
 */
export function CopyrightYear({ initial }: { initial: number }) {
  const [year, setYear] = useState(initial);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <time dateTime={String(year)}>{year}</time>;
}
