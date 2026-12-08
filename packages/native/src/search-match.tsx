import type { ReactNode } from "react";
import { searchMatch } from "../../../shared/package-runtime/search-match";
import { FontText } from "./internal";
import { typeStyle } from "./typography";

/** A label with the search query's first match marked; SearchInput's highlightMatch and its renderOption highlight().
 * The parts are text runs, so the result goes inside a Text. */
export function searchMatchNode(text: string, query: string): ReactNode {
  const parts = searchMatch(text, query);
  return parts ? <>{parts[0]}<FontText style={{ fontWeight: typeStyle("control").fontWeight }}>{parts[1]}</FontText>{parts[2]}</> : text;
}
