import type { VNodeChild } from "vue";
import { searchMatch } from "../../../shared/package-runtime/search-match";

/** A label with the search query's first match marked; SearchInput's highlightMatch and its option slot's highlight(). */
export function searchMatchNode(text: string, query: string): VNodeChild {
  const parts = searchMatch(text, query);
  return parts ? <>{parts[0]}<mark class="kjun-search-match">{parts[1]}</mark>{parts[2]}</> : text;
}
