import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import { tokens } from "@kjun-ui/tokens";
import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { createReorderMoves, reorderPlaceAmong, reorderWarning, type ReorderMove, type ReorderPlace } from "../../../shared/package-runtime/reorder";
import { revealMoved } from "../../../shared/package-runtime/reorder-scroll";
import type { ListChoiceValue } from "../../../shared/package-runtime/list-row";
import { KjunButton, KjunIcon } from "./button";
import { KjunText } from "./layout-primitives";
import { useKjunStyles } from "./provider";
import { KText } from "./internal";

export type KjunListReorderMove = ReorderMove<ListChoiceValue>;
/** The reorderable section's order and its move action, for the rows inside it; null outside one. */
export interface ReorderScope {
  order?: readonly ListChoiceValue[];
  /** Like Web: the rows on screen when they are only part of the order. */
  shown?: ReadonlySet<ListChoiceValue>;
  disabled: boolean;
  /** Like Web: why moving is off, read with the move buttons (its id on Native Web, the text as a hint on devices). */
  note?: { id: string; text: string };
  move: (value: ListChoiceValue, step: -1 | 1, name: string) => void;
}
export const ReorderContext = createContext<ReorderScope | null>(null);

/** A row's up and down buttons; the row draws them only when the section's order lists its value. */
export function ReorderControls({ value, name, place: position }: { value: ListChoiceValue; name: string; place?: ReorderPlace }) {
  const { colors } = useKjunStyles();
  const reorder = useContext(ReorderContext), m = useKjunMessages();
  const place = position ?? (reorder ? reorderPlaceAmong(reorder.order, value, reorder.shown) : null);
  if (!reorder || !place) return null;
  if (place.fixed) return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", flexShrink: 0,
      minHeight: tokens.button.heights.sm, minWidth: tokens.button.heights.sm * 2 + tokens.extensions.list.actionsGap,
      gap: tokens.space.inline.xs }}>
      <KjunIcon name="lock" size={tokens.extensions.menu.iconSize} color={colors.textSecondary} />
      <KjunText variant="caption" tone="secondary">{m.reorderFixed}</KjunText>
    </View>
  );
  const note = reorder.disabled ? reorder.note : undefined;
  const described = !note ? {} : Platform.OS === "web" ? { "aria-describedby": note.id } : { accessibilityHint: note.text };
  const button = (direction: "up" | "down") => (
    <KjunButton variant="ghost" size="sm" prefixIcon={direction === "up" ? "chevron-up" : "chevron-down"}
      ariaLabel={direction === "up" ? m.moveUp(name) : m.moveDown(name)} {...described}
      disabled={reorder.disabled || !place[direction]} onPress={() => reorder.move(value, direction === "up" ? -1 : 1, name)} />
  );
  return <View style={{ flexDirection: "row", alignItems: "center", flexShrink: 0, gap: tokens.extensions.list.actionsGap }}>{button("up")}{button("down")}</View>;
}

/** The section's side: reports moves and announces them (a live region on Native Web, the screen reader on devices). */
export function useReorder({ reorderable, order, shown, disabled, fixed, note, confirmButtons, onOrderChange, onReorder }: {
  reorderable: boolean; order?: readonly ListChoiceValue[]; fixed?: ReadonlySet<ListChoiceValue>; shown?: ReadonlySet<ListChoiceValue>; disabled: boolean; note?: { id: string; text: string };
  confirmButtons?: boolean;
  onOrderChange?: (order: ListChoiceValue[]) => void; onReorder?: (move: KjunListReorderMove) => void;
}) {
  const m = useKjunMessages();
  const [said, setSaid] = useState("");
  const latest = useRef({ order, disabled, fixed, onOrderChange, onReorder, m });
  latest.current = { order, disabled, fixed, onOrderChange, onReorder, m };
  // The same request-and-confirm rules as Web: a move is announced once the app's order shows it.
  const moves = useMemo(() => createReorderMoves({
    confirmButtons,
    order: () => latest.current.order, fixed: () => latest.current.fixed, disabled: () => latest.current.disabled,
    moved: (name, position, total) => latest.current.m.reorderMoved(name, position, total),
    say: text => { if (Platform.OS === "web") setSaid(text); else if (text) AccessibilityInfo.announceForAccessibility(text); },
    change: next => latest.current.onOrderChange?.(next),
  }), []);
  useEffect(() => {
    const warning = reorderable ? reorderWarning(order, "onOrderChange") : null;
    if (warning) console.warn(warning);
  }, [reorderable, order]);
  const pressed = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const done = moves.confirm(order);
    if (Platform.OS === "web" && done) {
      // Like Web: keep the moved row in view unless focus went elsewhere. Device apps scroll their own ScrollView.
      const control = pressed.current, active = document.activeElement;
      if (control?.isConnected && (active === control || active === document.body)) revealMoved(control);
      pressed.current = null;
    }
    if (confirmButtons && done && order && done.focus !== "handle")
      latest.current.onReorder?.({ value: done.value, from: done.to - done.focus, to: done.to, order: order.slice() });
  }, [order, confirmButtons, moves]);
  useEffect(() => { if (!reorderable || disabled) moves.expect(null); }, [reorderable, disabled]);
  const context = useMemo<ReorderScope | null>(() => reorderable ? {
    order, shown, disabled, note,
    move: (value, step, name) => {
      if (Platform.OS === "web") pressed.current = document.activeElement as HTMLElement | null;
      const result = moves.step(value, step, name);
      if (result && !confirmButtons) latest.current.onReorder?.(result);
    },
  } : null, [reorderable, order, shown, disabled, note?.id, note?.text]);
  // Native Web has no announce call, so the move is spoken from a polite live region that takes no room.
  const status = reorderable && Platform.OS === "web"
    ? <View role="status" style={{ pointerEvents: "none", position: "absolute", opacity: 0 }}><KText>{said}</KText></View> : null;
  return { context, status };
}
