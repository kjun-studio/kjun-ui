import { readableInk } from "./color";

export type SwatchSize = "sm" | "md" | "lg";
export type SwatchInk = "light" | "dark";
export type SwatchShape = "circle" | "square";
/** Add button look: a dashed outline (default) or a filled swatch with no outline. */
export type SwatchAddVariant = "dashed" | "filled";

export interface SwatchOption {
  value: string;
  label: string;
  color?: string;
  ink?: SwatchInk;
  icon?: string;
  text?: string;
  /** Image URL drawn to cover the swatch; the selection shows only as the ring. */
  image?: string;
  disabled?: boolean;
}

export type SwatchContent = "icon" | "text" | "image" | "check" | "none";

const hexColor = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function swatchContent(option: SwatchOption, selected: boolean): SwatchContent {
  if (option.icon) return "icon";
  if (option.text) return "text";
  if (option.image) return "image";
  return selected ? "check" : "none";
}

export function swatchInk(option: SwatchOption): SwatchInk | undefined {
  const { color, ink } = option;
  if (!color) return undefined;
  return ink ?? (hexColor.test(color) ? readableInk(color) : "dark");
}

export function swatchColumnBasis(columns: number | undefined): string | undefined {
  if (columns === undefined || !Number.isInteger(columns) || columns < 1) return undefined;
  const percentage = Number((100 / columns).toFixed(6));
  return `${percentage}%`;
}

/** Each column needs room for a full ring on both sides, including adjacent hover and selection rings. */
export function swatchColumnGap(width: number | undefined, columns: number | undefined, side: number, ringOutset: number) {
  if (width === undefined || columns === undefined || swatchColumnBasis(columns) === undefined) return undefined;
  const gap = width / columns - side;
  return gap >= 2 * ringOutset ? gap : undefined;
}

export function swatchSize(size: unknown): SwatchSize {
  return size === "sm" || size === "lg" ? size : "md";
}

export function swatchAddVariant(variant: unknown): SwatchAddVariant {
  return variant === "filled" ? "filled" : "dashed";
}

export function swatchShape(shape: unknown): SwatchShape {
  return shape === "square" ? "square" : "circle";
}
