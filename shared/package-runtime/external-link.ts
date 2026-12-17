/** Only http(s) URLs open; anything else ("javascript:", relative paths, typos) yields "". */
export function safeExternalUrl(href: string) {
  try {
    const url = new URL(href);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
/**
 * An in-app link's address. Relative paths, web, mail, phone and app addresses pass; one that would run as script
 * ("javascript:", "vbscript:", "data:") yields undefined. Browsers ignore control characters and spaces while reading
 * the scheme, so they are dropped before the check. React blocks javascript: itself; Vue does not.
 */
export function safeLinkHref(href: string | undefined): string | undefined {
  return href !== undefined && /^(?:javascript|vbscript|data):/i.test(String(href).replace(/[\u0000-\u0020]/g, "")) ? undefined : href;
}
/** An icon-only link's name: the app's label, or the generic one. A text link is named by its own text. */
export function externalLinkIconName(label: string | undefined, fallback: string) {
  return label || fallback;
}
