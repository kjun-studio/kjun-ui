import type { ReactNode } from "react";
import { searchMatch } from "../../../shared/package-runtime/search-match";

/** A label with the search query's first match marked; SearchInput's highlightMatch and its renderOption highlight(). */
export function searchMatchNode(text: string, query: string): ReactNode {
  const parts = searchMatch(text, query);
  return parts ? <>{parts[0]}<mark className="kjun-search-match">{parts[1]}</mark>{parts[2]}</> : text;
}
