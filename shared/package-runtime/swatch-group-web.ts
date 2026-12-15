import { tokens } from "@kjun-ui/tokens";
import { swatchColumnBasis, swatchColumnGap, type SwatchSize } from "./swatch-group";

/** The group's content box can be narrower than its parent. Only measure groups with explicit columns. */
export function observeSwatchColumns(group: HTMLElement, columns: number | undefined, size: SwatchSize) {
  if (swatchColumnBasis(columns) === undefined || typeof ResizeObserver === "undefined") return;
  const { size: sides, ringWidth, ringGap } = tokens.extensions.swatchGroup;
  const update = (width: number) => {
    const gap = swatchColumnGap(width, columns, sides[size], ringWidth + ringGap);
    group.toggleAttribute("data-grid", gap !== undefined);
    if (gap === undefined) group.style.removeProperty("--_kjun-swatch-row-gap");
    else group.style.setProperty("--_kjun-swatch-row-gap", `${gap}px`);
  };
  const observer = new ResizeObserver(([entry]) => update(entry.contentRect.width));
  observer.observe(group);
  return () => {
    observer.disconnect();
    group.removeAttribute("data-grid");
    group.style.removeProperty("--_kjun-swatch-row-gap");
  };
}
