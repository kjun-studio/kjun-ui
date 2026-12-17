// The web side of reordering a list by hand, shared by the React and Vue list sections: button presses, a handle that
// is grabbed with the keyboard or dragged with a pointer, and what happens once the app applies each new order.
// The app owns the order, so every move is a request; announcing and focusing wait for the order that confirms it.
import { tokens } from "@kjun-ui/tokens";
import { createReorderMoves, reorderDragStep, reorderFocus, reorderKeyAction, reorderMove, reorderPlace, sameOrder, type ReorderKey, type ReorderMove } from "./reorder";
import { createEdgeScroll, revealMoved } from "./reorder-scroll";

export interface ReorderHost {
  order: () => readonly ReorderKey[] | undefined;
  disabled: () => boolean;
  /** The section's list element. */
  list: () => HTMLElement | null;
  /** Selects the movable rows' control groups inside list(); a list section's own rows by default. */
  controls?: string;
  /** Selects the root that owns a control group: one whose nearest such root is not list() belongs to a nested table or list. */
  owner?: string;
  /** Standalone blocks only finish a button move once their controlled order reflects it. */
  confirmButtons?: boolean;
  fixed?: () => ReadonlySet<ReorderKey> | undefined;
  text: () => {
    moved: (name: string, position: number, total: number) => string;
    grabbed: (name: string) => string;
    dropped: (name: string, position: number, total: number) => string;
    cancelled: (name: string) => string;
  };
  /** Sets the live region's text. */
  say: (text: string) => void;
  /** The row whose handle holds it (keyboard grab or pointer drag), or null. */
  grabbed: (value: ReorderKey | null) => void;
  /** Asks the app for this order. */
  change: (order: ReorderKey[]) => void;
  /** A finished move: one button press, or a whole grab or drag from where it started to where it ended. */
  moved: (move: ReorderMove) => void;
}
interface KeyEvent { key: string; repeat?: boolean; preventDefault: () => void }
interface PressEvent { pointerId: number; button: number; clientX: number; clientY: number; preventDefault: () => void }

// A section's own movable rows; a list nested inside a row is another section's business.
const listControls = ":scope > .kjun-list-row > .kjun-list-actions > [data-reorder-index]";
/** How long a drop waits for the app to apply the last step before it reports the order as it stands. */
const DROP_WAIT_MS = 1500;

export function createReorderSession(host: ReorderHost) {
  const controls = host.controls ?? listControls;
  const moves = createReorderMoves({ order: host.order, confirmButtons: host.confirmButtons, fixed: host.fixed, disabled: host.disabled, say: host.say, change: host.change,
    moved: (name, position, total) => host.text().moved(name, position, total) });
  const { waiting, step } = moves;
  // Focus that could not follow a move because its control was off (the app turned moving off while it saved).
  let refocus: { value: ReorderKey; focus: -1 | 1 | "handle" } | null = null;
  // A row held by its handle: `pointer` is the dragging pointer's id, or null for a keyboard grab. `dropping` is a
  // drop that waits for the last step to be applied.
  let session: {
    value: ReorderKey; name: string; from: number; pointer: number | null;
    accepted: readonly ReorderKey[]; fixed?: ReadonlySet<ReorderKey>; dropping?: ReturnType<typeof setTimeout>;
  } | null = null;
  let tapped: ReorderKey | null = null;
  let unbind: (() => void) | null = null, pointerY = 0;
  // A grab or drop made by a key press: the click that some browsers send for the same press is not a second one.
  let keyPress = false, skipClick = false;

  // This section's own control groups: a table or list nested in a row keeps its own.
  const marks = () => {
    const list = host.list();
    return Array.from(list?.querySelectorAll<HTMLElement>(controls) ?? []).filter(mark => !host.owner || mark.closest(host.owner + ", .kjun-reorder, .kjun-list, .kjun-table-state") === list);
  };
  // Never take focus from an editor, another row or a nested list. The original control
  // may still be active, or the browser may have blurred it while moving/disabling it.
  const focusControl = (value: ReorderKey, wanted: -1 | 1 | "handle") => {
    const list = host.list(), doc = list?.ownerDocument, active = doc?.activeElement, order = host.order(), place = reorderPlace(order, value);
    if (!list || !doc || !place) return true;
    const group = marks().find(mark => Number(mark.dataset.reorderIndex) === place.index);
    if (!group) return true;
    const previous = wanted === "handle" ? "handle" : wanted < 0 ? "up" : "down";
    // A move by keyboard or button can take the row out of view. Someone working elsewhere is not scrolled away.
    if (!active || active === doc.body || group.contains(active) || active.closest("[role=menu]")) revealMoved(group);
    if (active && active !== doc.body && active !== group.querySelector(`[data-reorder="${previous}"]`)) return true;
    const which = wanted === "handle" ? "handle" : reorderFocus(order, value, wanted, host.fixed?.());
    const control = which ? group.querySelector<HTMLElement>(`[data-reorder="${which}"]`) : null;
    control?.focus({ preventScroll: true });
    return !control || doc.activeElement === control;
  };
  const release = () => {
    unbind?.();
    unbind = null;
    if (session?.dropping) clearTimeout(session.dropping);
    session = null;
    host.grabbed(null);
  };
  const stillCurrent = (held: NonNullable<typeof session>, order: readonly ReorderKey[] | undefined) => {
    const fixed = host.fixed?.();
    return sameOrder(order, held.accepted) && held.accepted.every(id => !!held.fixed?.has(id) === !!fixed?.has(id));
  };
  const abandon = () => {
    release();
    moves.expect(null);
    host.say("");
  };
  // Reports the whole grab or drag: from where it started to where the row now is.
  const drop = () => {
    const held = session;
    if (!held) return;
    const order = host.order();
    if (!order || !stillCurrent(held, order)) return abandon();
    release();
    const place = reorderPlace(order, held.value);
    if (place && place.index !== held.from) host.moved({ value: held.value, from: held.from, to: place.index, order: order.slice() });
    if (place) host.say(host.text().dropped(held.name, place.index + 1, place.total));
  };
  const end = (how: "drop" | "cancel") => {
    const held = session;
    if (!held || held.dropping) return;
    if (how === "drop") {
      // A step still on its way to the app is part of this move: the drop waits for it, but not for ever.
      if (!waiting()) return drop();
      unbind?.();
      unbind = null;
      held.dropping = setTimeout(() => { moves.expect(null); drop(); }, DROP_WAIT_MS);
      return;
    }
    const order = host.order();
    if (!order || !stillCurrent(held, order)) return abandon();
    const place = reorderPlace(order, held.value);
    release();
    const back = place && (place.index !== held.from || waiting()) ? reorderMove(order, place.index, held.from).slice() : null;
    moves.expect(back ? { value: held.value, name: held.name, to: held.from, at: Date.now(), focus: "handle", quiet: true,
      snapshot: { before: order.slice(), expected: back.slice() } } : null);
    if (back) host.change(back);
    host.say(host.text().cancelled(held.name));
  };
  // The movable rows' boxes in order, and the place among them of the row at an order index.
  const rows = (index: number) => {
    const sorted = marks().sort((a, b) => Number(a.dataset.reorderIndex) - Number(b.dataset.reorderIndex));
    const boxes = sorted.map(mark => (mark.closest(".kjun-list-row, .kjun-reorder-item") ?? mark).getBoundingClientRect());
    return { boxes, at: sorted.findIndex(mark => Number(mark.dataset.reorderIndex) === index) };
  };
  // One step toward the pointer; the next waits for the app to apply this one.
  const advance = () => {
    const place = session && !session.dropping && !waiting() ? reorderPlace(host.order(), session.value) : null;
    if (!session || !place) return;
    const { boxes, at } = rows(place.index), direction = reorderDragStep(pointerY, boxes, at);
    if (direction) step(session.value, direction, session.name, "handle", true);
  };
  const listen = (doc: Document, handlers: Record<string, (event: any) => void>) => {
    for (const [type, handler] of Object.entries(handlers)) doc.addEventListener(type, handler, true);
    unbind = () => { for (const [type, handler] of Object.entries(handlers)) doc.removeEventListener(type, handler, true); };
  };
  const hold = (value: ReorderKey, name: string, pointer: number | null) => {
    const order = host.order(), fixed = host.fixed?.();
    const place = reorderPlace(order, value, fixed);
    // A row already held (another handle's grab) is dropped where it is first.
    if (session) end("drop");
    if (!order || !place || (!place.up && !place.down) || session) return false;
    moves.expect(null);
    session = { value, name, from: place.index, pointer, accepted: order.slice(), fixed };
    host.grabbed(value);
    return true;
  };
  const grab = (value: ReorderKey, name: string, target?: Element | null) => {
    const doc = host.list()?.ownerDocument;
    if (!doc || !hold(value, name, null)) return;
    host.say(host.text().grabbed(name));
    // A press anywhere else drops the row where it is.
    listen(doc, { pointerdown: (press: Event) => { if (press.target !== target && !target?.contains(press.target as Node)) end("drop"); } });
  };
  const heldByKey = (value: ReorderKey) => session?.value === value && session.pointer === null;

  return {
    /** An up or down button: one step, one finished move. */
    press(value: ReorderKey, direction: -1 | 1, name: string) {
      refocus = null;
      const result = step(value, direction, name, direction);
      if (result && !host.confirmButtons) host.moved(result);
    },
    /** A key on a row's handle. */
    key(event: KeyEvent, value: ReorderKey, name: string, target?: Element | null) {
      const action = host.disabled() ? null : reorderKeyAction(event.key, heldByKey(value));
      if (!action) return;
      if (action === "leave") return end("drop");
      event.preventDefault();
      if (action === "up" || action === "down") return void step(value, action === "up" ? -1 : 1, name, "handle");
      if (action === "cancel") return end("cancel");
      // A held key repeats: one press grabs or drops once.
      if (event.repeat) return;
      keyPress = true;
      if (action === "grab") grab(value, name, target);
      else end("drop");
    },
    /** The key press that grabbed or dropped is over; the click a browser may still send for it is ignored. */
    keyUp() {
      if (!keyPress) return;
      keyPress = false;
      skipClick = true;
      setTimeout(() => { skipClick = false; }, 0);
    },
    /** A click without a pointer (a screen reader's press): grabs the row, or drops it when it is held. */
    click(event: { detail: number }, value: ReorderKey, name: string, target?: Element | null) {
      if (skipClick || keyPress || event.detail !== 0 || host.disabled()) return;
      if (heldByKey(value)) end("drop");
      else grab(value, name, target);
    },
    /** A pointer pressing a row's handle starts a drag; the row steps as the pointer passes its neighbours. */
    pointerDown(event: PressEvent, value: ReorderKey, name: string, menu = false) {
      const list = host.list(), doc = list?.ownerDocument;
      tapped = null;
      if (host.disabled() || event.button !== 0 || !doc || session?.pointer != null || !hold(value, name, event.pointerId)) return;
      // No text selection while dragging.
      event.preventDefault();
      const { clientX, clientY } = event;
      pointerY = clientY;
      let tap = menu;
      const edge = createEdgeScroll(list, clientY, tokens.extensions.calendar.longPressSlop);
      const withinTap = (p: PointerEvent) => Math.hypot(p.clientX - clientX, p.clientY - clientY) <= tokens.extensions.calendar.longPressSlop;
      // Document listeners rather than pointer capture: the row's elements are moved in the DOM as it steps.
      const mine = (pointer: PointerEvent) => pointer.pointerId === session?.pointer;
      listen(doc, {
        pointermove: (pointer: PointerEvent) => {
          if (!mine(pointer) || (tap && withinTap(pointer))) return;
          tap = false;
          pointerY = pointer.clientY;
          advance();
          edge.move(pointerY);
        },
        // The rows pass under a still pointer, whoever scrolls.
        scroll: () => { if (!tap) advance(); },
        pointerup: (pointer: PointerEvent) => {
          if (!mine(pointer)) return;
          if (tap && withinTap(pointer)) {
            tapped = value;
            release();
          } else end("drop");
        },
        pointercancel: (pointer: PointerEvent) => { if (mine(pointer)) end("cancel"); },
        keydown: (key: KeyboardEvent) => { if (key.key === "Escape") { key.preventDefault(); end("cancel"); } },
      });
      const off = unbind;
      unbind = () => { off?.(); edge.stop(); };
    },
    /** A browser may send a click even after dragging back to the same handle. */
    menuClick(event: { detail: number; stopPropagation: () => void }, value: ReorderKey) {
      if (event.detail ? tapped !== value : keyPress || skipClick) event.stopPropagation();
      tapped = null;
    },
    /** Called once the DOM shows an order: confirms the pending step, if this order is it. */
    confirm(order: readonly ReorderKey[] | undefined) {
      // A step a drop was waiting for is reported by the drop, not on its own.
      const done = moves.confirm(order, !session?.dropping);
      if (session) {
        if (done?.focus === "handle" && order) session.accepted = order.slice();
        if (!stillCurrent(session, order)) return abandon();
      }
      if (!done) return;
      if (host.confirmButtons && order && done.focus !== "handle") {
        host.moved({ value: done.value, from: done.to - done.focus, to: done.to, order: order.slice() });
      }
      if (session?.dropping) return drop();
      // During a pointer drag focus stays where it is, and the pointer may already be past the next row.
      if (session && session.pointer !== null) return advance();
      refocus = focusControl(done.value, done.focus) ? null : { value: done.value, focus: done.focus };
    },
    /**
     * Moving was turned off. A held row is let go where it is: the app that turned moving off (often to save a step)
     * is not asked for another order. Nothing stays pending.
     */
    reset() {
      tapped = null;
      if (session?.dropping) clearTimeout(session.dropping);
      if (session) { session.dropping = undefined; drop(); }
      moves.expect(null);
    },
    /** Moving is on again and its controls are drawn: focus goes to the moved row's control if it could not before. */
    resume() {
      const later = refocus;
      refocus = null;
      if (later) focusControl(later.value, later.focus);
    },
    dispose() {
      moves.expect(null);
      refocus = null;
      if (session) release();
    },
  };
}
export type ReorderSession = ReturnType<typeof createReorderSession>;
