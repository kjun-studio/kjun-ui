/** The first place a search query appears in a label, ignoring case: [before, match, after], or null with no match. */
export function searchMatch(text: string, query: string): [string, string, string] | null {
  const needle = query.trim();
  if (!needle || !text) return null;
  const lower = text.toLocaleLowerCase();
  // A case fold that changes the length (a few non-Latin letters) would shift the slice; such labels stay plain.
  if (lower.length !== text.length) return null;
  const at = lower.indexOf(needle.toLocaleLowerCase());
  return at < 0 ? null : [text.slice(0, at), text.slice(at, at + needle.length), text.slice(at + needle.length)];
}
