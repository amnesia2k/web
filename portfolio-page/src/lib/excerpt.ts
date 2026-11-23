/**
 * Shortens text for previews and meta descriptions. Prefers ending on a
 * full sentence; otherwise cuts at the last whole word and adds an
 * ellipsis. Never cuts mid-word.
 */
export function excerpt(text: string, maxLength = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;

  const window = clean.slice(0, maxLength + 1);

  // Last sentence end that still leaves a meaningful preview.
  const sentenceEnd = Math.max(window.lastIndexOf(". "), window.lastIndexOf("! "), window.lastIndexOf("? "));
  if (sentenceEnd >= maxLength * 0.5) return clean.slice(0, sentenceEnd + 1);

  const wordEnd = window.lastIndexOf(" ");
  const cut = clean.slice(0, wordEnd > 0 ? wordEnd : maxLength).replace(/[\s,;:–—-]+$/, "");
  return `${cut}…`;
}
