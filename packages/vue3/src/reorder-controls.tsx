import { computed, onBeforeUnmount, provide, ref, watch, type InjectionKey, type VNodeChild } from "vue";
import { reorderWarning, type ReorderMove, type ReorderPlace } from "../../../shared/package-runtime/reorder";
import { createReorderSession, type ReorderSession } from "../../../shared/package-runtime/reorder-session";
import type { ListChoiceValue } from "../../../shared/package-runtime/list-row";
import type { KjunMessages } from "../../../shared/package-runtime/messages/ko";
import { tokens } from "@kjun-ui/tokens";
import { KjunDropdown, KjunDropdownItem } from "./dropdown";
import { KjunText } from "./layout-primitives";
import { KjunButton, KjunIcon } from "./button";
import { useKjunMessages } from "./runtime/messages";

export type KjunListReorderMove = ReorderMove<ListChoiceValue>;
export type KjunListReorderControls = "buttons" | "handle" | "both";
/** A reorderable section's or table's order and its move actions, for the rows inside it; null outside one. */
export interface ReorderScope {
  order?: readonly ListChoiceValue[];
  /** Like React: the rows on screen when they are only part of the order. */
  shown?: ReadonlySet<ListChoiceValue>;
  disabled: boolean;
  controls: KjunListReorderControls;
  /** The row held by its handle, by a keyboard grab or a pointer drag. */
  grabbed: ListChoiceValue | null;
  /** Id of the text that says why moving is off. */
  noteId?: string;
  session: ReorderSession;
}
export const kjunReorderKey: InjectionKey<{ readonly value: ReorderScope | null }> = Symbol("kjunReorder");

/** A row's move controls, drawn only when the section's order lists its value. */
export function renderReorderControls(reorder: ReorderScope, place: ReorderPlace, value: ListChoiceValue, name: string, m: KjunMessages, menu = false): VNodeChild {
  const { session, controls } = reorder, described = reorder.disabled ? reorder.noteId : undefined;
  if (place.fixed) return <span class="kjun-reorder-fixed" data-controls={controls}>
    <KjunIcon name="lock" size={tokens.extensions.menu.iconSize} />
    <KjunText variant="caption" tone="secondary">{m.reorderFixed}</KjunText>
  </span>;
  const withMenu = menu && controls === "handle";
  const handle = () => <KjunButton variant="ghost" size="sm" prefixIcon="grip-vertical" data-reorder="handle" ariaLabel={m.reorderHandle(name)}
    aria-describedby={described} disabled={reorder.disabled || (!place.up && !place.down)}
    {...({ "aria-pressed": reorder.grabbed === value,
      onPointerdown: (event: PointerEvent) => session.pointerDown(event, value, name, withMenu),
      onKeydown: (event: KeyboardEvent) => session.key(event, value, name, event.currentTarget as Element),
      onKeyup: () => session.keyUp() } as Record<string, unknown>)}
    onClick={withMenu ? undefined : (event: MouseEvent) => session.click(event, value, name, event.currentTarget as Element)} />;
  if (withMenu) return (
    <div class="kjun-list-reorder" data-reorder-index={place.index}
      {...{ onClickCapture: (event: MouseEvent) => session.menuClick(event, value) }}>
      <KjunDropdown placement="bottom-end">{{ trigger: handle, default: () => [
        <KjunDropdownItem icon="chevron-up" disabled={!place.up} onClick={() => session.press(value, -1, name)}>{m.reorderUp}</KjunDropdownItem>,
        <KjunDropdownItem icon="chevron-down" disabled={!place.down} onClick={() => session.press(value, 1, name)}>{m.reorderDown}</KjunDropdownItem>,
      ] }}</KjunDropdown>
    </div>
  );
  const button = (direction: "up" | "down") => (
    <KjunButton variant="ghost" size="sm" prefixIcon={direction === "up" ? "chevron-up" : "chevron-down"} data-reorder={direction}
      ariaLabel={direction === "up" ? m.moveUp(name) : m.moveDown(name)} aria-describedby={described}
      disabled={reorder.disabled || !place[direction]} onClick={() => session.press(value, direction === "up" ? -1 : 1, name)} />
  );
  return (
    <span class="kjun-list-reorder" data-reorder-index={place.index}>
      {/* The handle drags with a pointer; Enter, Space or a screen reader's press grabs the row and the arrows move it. */}
      {controls !== "buttons" && handle()}
      {controls !== "handle" && button("up")}{controls !== "handle" && button("down")}
    </span>
  );
}

/** The section's side: reports moves, announces them and keeps focus on the moved row's control. */
export function useReorder(options: {
  reorderable: () => boolean; order: () => readonly ListChoiceValue[] | undefined; disabled: () => boolean; controls: () => KjunListReorderControls;
  noteId: () => string | undefined; list: () => HTMLElement | null; shown?: () => ReadonlySet<ListChoiceValue> | undefined;
  /** Where the movable rows' controls are inside list (a Table's rows rather than a list section's). */
  selector?: string;
  /** The root selector that owns those controls, so a table nested in a row keeps its own. */
  owner?: string;
  /** Standalone blocks render their own controls. List rows in their content belong to a different scope. */
  isolateContent?: boolean;
  confirmButtons?: boolean;
  fixed?: () => ReadonlySet<ListChoiceValue> | undefined;
  onOrderChange: (order: ListChoiceValue[]) => void; onReorder: (move: KjunListReorderMove) => void;
}) {
  const m = useKjunMessages(), said = ref(""), grabbed = ref<ListChoiceValue | null>(null);
  const session = createReorderSession({
    order: options.order, fixed: options.fixed, disabled: options.disabled, list: options.list, controls: options.selector, owner: options.owner, confirmButtons: options.confirmButtons,
    text: () => ({ moved: m.value.reorderMoved, grabbed: m.value.reorderGrabbed, dropped: m.value.reorderDropped, cancelled: m.value.reorderCancelled }),
    say: text => { said.value = text; }, grabbed: value => { grabbed.value = value; },
    change: options.onOrderChange, moved: options.onReorder,
  });
  // Also observe a parent applying update:order with splice on the same reactive array.
  const sequence = computed(() => options.order()?.slice());
  watch([options.reorderable, sequence], ([reorderable, order]) => {
    const warning = reorderable ? reorderWarning(order, "v-model:order") : null;
    if (warning) console.warn(warning);
  }, { immediate: true });
  // An order that shows the moved row at its new place confirms the move: it is announced, and focus follows the
  // row's control to where it now is. An order drawn again unchanged, or changed for another reason, does neither.
  watch([sequence, () => options.fixed?.()], ([order]) => session.confirm(order), { flush: "post" });
  // Like React: turned off, a held row is let go; turned on again, focus that could not follow a move goes to its row.
  watch(() => !options.reorderable() || options.disabled(), off => { if (off) session.reset(); else session.resume(); }, { flush: "post" });
  onBeforeUnmount(() => session.dispose());
  const context = computed<ReorderScope | null>(() => options.reorderable()
    ? { order: options.order(), shown: options.shown?.(), disabled: options.disabled(), controls: options.controls(), grabbed: grabbed.value, noteId: options.noteId(), session } : null);
  provide(kjunReorderKey, options.isolateContent ? { value: null } : context);
  return { said, context };
}
