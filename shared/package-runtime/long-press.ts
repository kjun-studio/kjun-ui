import { tokens } from "@kjun-ui/tokens";

// Same threshold as a calendar day. Never capture the pointer or prevent the
// initial press: focus, scrolling, short taps and native links stay intact.
const { longPressDelay, longPressSlop, pressGuard } = tokens.extensions.calendar;
export const longPressAttributes = { "aria-keyshortcuts": "Shift+Enter", "data-kjun-long-press": "" } as const;

export function bindLongPress(node: HTMLElement, invoke: () => void) {
  const doc = node.ownerDocument;
  let cancel: ((force?: boolean) => void) | undefined;
  let touchMenu = false;

  const down = (event: PointerEvent) => {
    cancel?.(true);
    touchMenu = event.pointerType === "touch" || event.pointerType === "pen";
    if (event.defaultPrevented || event.button !== 0 || !event.isPrimary) return;
    const { pointerId, clientX, clientY } = event;
    const watch = new AbortController();
    const options = { capture: true, signal: watch.signal };
    let consumed = false;
    let expiry: ReturnType<typeof setTimeout> | undefined;
    const timer = setTimeout(() => {
      if (!node.isConnected) { finish(); return; }
      consumed = true;
      invoke();
    }, longPressDelay);
    const finish = () => {
      clearTimeout(timer);
      clearTimeout(expiry);
      watch.abort();
      cancel = undefined;
    };
    // A callback can remove itself or make a control busy. Until release, its
    // click must still be blocked, including navigation and form submission.
    cancel = force => { if (force || !consumed || !node.isConnected) finish(); };
    const abandon = () => {
      clearTimeout(timer);
      consumed = true;
    };
    doc.addEventListener("pointermove", e => {
      if (e.pointerId === pointerId && Math.hypot(e.clientX - clientX, e.clientY - clientY) > longPressSlop) abandon();
    }, options);
    doc.addEventListener("pointerup", e => {
      if (e.pointerId !== pointerId) return;
      clearTimeout(timer);
      if (!consumed) finish();
      else expiry = setTimeout(finish, pressGuard);
    }, options);
    doc.addEventListener("pointercancel", e => { if (e.pointerId === pointerId) finish(); }, options);
    doc.addEventListener("pointerdown", finish, options);
    doc.addEventListener("scroll", abandon, options);
    doc.addEventListener("visibilitychange", finish, options);
    // Focusing this control blurs the previous element just after pointerdown.
    // Listening in capture would cancel every hold that moves focus.
    doc.defaultView?.addEventListener("blur", finish, { signal: watch.signal });
    node.addEventListener("dragstart", abandon, options);
    node.addEventListener("click", e => {
      if (!consumed || e.detail === 0) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      finish();
    }, options);
  };
  const menu = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    // A touch browser may also send contextmenu, even after pointercancel.
    // Only the timer owns a touch hold. A mouse right press resets touchMenu.
    if (!touchMenu && !cancel) invoke();
  };
  const key = (event: KeyboardEvent) => {
    if (event.target !== node || event.defaultPrevented || event.isComposing || !event.shiftKey || event.key !== "Enter") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!event.repeat) invoke();
  };
  node.addEventListener("pointerdown", down);
  node.addEventListener("contextmenu", menu);
  node.addEventListener("keydown", key, true);
  return () => {
    cancel?.();
    node.removeEventListener("pointerdown", down);
    node.removeEventListener("contextmenu", menu);
    node.removeEventListener("keydown", key, true);
  };
}
