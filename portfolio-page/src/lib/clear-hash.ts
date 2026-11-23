/**
 * Drops any "#section" from the address bar without navigating or adding a
 * history entry. It keeps `history.state`, which the Next.js router uses.
 */
export function clearHash() {
  if (!location.hash) return;
  history.replaceState(history.state, "", location.pathname + location.search);
}
