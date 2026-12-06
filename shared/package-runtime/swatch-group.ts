import { readableInk } from "./color";

export type SwatchSize = "sm" | "md" | "lg";
export type SwatchInk = "light" | "dark";

export interface SwatchOption {
  value: string;
  label: string;
  color?: string;
  ink?: SwatchInk;
  icon?: string;
  text?: string;
  disabled?: boolean;
}

export type SwatchContent = "icon" | "text" | "check" | "none";

const hexColor = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function swatchContent(option: SwatchOption, selected: boolean): SwatchContent {
  if (option.icon) return "icon";
  if (option.text) return "text";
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

export function swatchSize(size: unknown): SwatchSize {
  return size === "sm" || size === "lg" ? size : "md";
}
