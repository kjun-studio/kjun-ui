import { useId, type ReactNode } from "react";
import { reorderBlocks, reorderDuplicates, type ReorderKey, type ReorderMove } from "./reorder";
import type { StackGap } from "./layout-primitives";

export type KjunReorderKey = ReorderKey;
export type KjunReorderMove = ReorderMove;
export type KjunReorderControls = "buttons" | "handle" | "both";
export interface KjunReorderItem {
  value: ReorderKey;
  index: number;
  /** Place once, outside a button or link, when controlsPlacement is "custom". */
  moveControls: ReactNode;
}
export interface KjunReorderProps {
  order: readonly ReorderKey[];
  onOrderChange?: (order: ReorderKey[]) => void;
  onReorder?: (move: ReorderMove) => void;
  renderItem: (item: KjunReorderItem) => ReactNode;
  itemLabel?: (value: ReorderKey, index: number) => string;
  /** Native always uses buttons. */
  controls?: KjunReorderControls;
  /** In handle mode, a pointer click opens the move menu. Native keeps the move buttons. */
  handlePress?: "menu";
  /** Fixed items stay editable. Other items cannot cross their position. */
  fixedValues?: readonly ReorderKey[];
  controlsPlacement?: "end" | "custom";
  gap?: StackGap;
  disabled?: boolean;
  disabledText?: string;
  ariaLabel?: string;
}

export function useReorderBlocks(props: KjunReorderProps) {
  const id = useId();
  const disabled = !!props.disabled || reorderDuplicates(props.order);
  const note = disabled && props.disabledText ? { id: "kjun-reorder-" + id, text: props.disabledText } : undefined;
  const fixed = props.fixedValues && new Set(props.fixedValues);
  return { disabled, note, fixed, custom: props.controlsPlacement === "custom", blocks: reorderBlocks(props.order, props.itemLabel, fixed) };
}
