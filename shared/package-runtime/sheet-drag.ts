// Sheet gestures on the web. The decisions live in sheet-detents.ts and are shared with Native (PanResponder); this file
// is framework-free DOM, so React and Vue 3 bind the same handlers.
import { tokens } from "@kjun-ui/tokens";
import { sheetDragFade, sheetDragHeight, sheetRelease, sheetStopHeight, sheetStops, type SheetDetent, type SheetDetentSizes, type SheetStop } from "./sheet-detents";

// Presses on controls inside the handle or header (the close button, header actions) stay presses.
const interactive = "button, a, input, select, textarea, [role='button'], [contenteditable='true']";
/** Movement in px before a touch on the body counts as a drag or a scroll. */
const touchSlop = 6;
/** Vertical movement in px before a pointer press on the handle or header becomes a drag. */
const pointerDragSlop = 3;
const animations = new WeakMap<HTMLElement, () => void>();
function cancelSheetAnimation(panel: HTMLElement) {
  animations.get(panel)?.();
  animations.delete(panel);
}

export interface SheetGestureTarget {
  /** The overlay that carries the backdrop. */
  overlay: () => HTMLElement | null;
  /** The panel that changes height and moves with the pointer. */
  panel: () => HTMLElement | null;
  detents: () => readonly SheetDetent[];
  /** Share of the window a half detent takes (tokens sheet.halfRatio). */
  halfRatio: number;
  /** Dismiss distance in px below the lowest stop (tokens sheet.dismissDistance). */
  distance: number;
  enabled: () => boolean;
  /** Whether a drag may close the sheet (closeOnDrag). */
  dismissible: () => boolean;
  onSettle: (detent: SheetDetent) => void;
  onDismiss: () => void;
}

function reducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** What this panel's detents are measured from: its height limit, the visible window, and what the content needs. */
export function measureSheetSizes(panel: HTMLElement, halfRatio: number): SheetDetentSizes {
  const view = panel.ownerDocument.defaultView ?? window;
  // While the on-screen keyboard shows, the overlay carries the height left above it (sheet-keyboard.ts).
  const overlay = panel.closest<HTMLElement>(".kjun-sheet-overlay");
  const visible = overlay ? parseFloat(overlay.style.getPropertyValue("--_kjun-sheet-visible")) : NaN;
  const windowHeight = Number.isFinite(visible) && visible > 0 ? visible : view.innerHeight;
  const full = parseFloat(view.getComputedStyle(panel).maxHeight) || windowHeight;
  const dialog = panel.querySelector<HTMLElement>(".kjun-sheet-dialog");
  let content = 0;
  if (dialog) {
    const style = view.getComputedStyle(dialog);
    content = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    for (const child of Array.from(dialog.children) as HTMLElement[]) {
      const position = view.getComputedStyle(child).position;
      if (position === "absolute" || position === "fixed") continue;
      content += child.classList.contains("kjun-sheet-body") ? child.scrollHeight : child.getBoundingClientRect().height;
    }
  }
  return { content, window: windowHeight, full, halfRatio };
}

/** Each detent's height for this panel. */
export function measureSheetStops(panel: HTMLElement, detents: readonly SheetDetent[], halfRatio: number): SheetStop[] {
  return sheetStops(detents, measureSheetSizes(panel, halfRatio));
}

/** Watches panel size, window resize and visualViewport changes so dimFrom stays accurate as content or viewport changes. */
export function observeSheetSizes(panel: HTMLElement, onChange: () => void) {
  const view = panel.ownerDocument.defaultView ?? window;
  const viewport = view.visualViewport;
  let observer: ResizeObserver | undefined;
  if (typeof ResizeObserver === "function") {
    observer = new ResizeObserver(onChange);
    observer.observe(panel);
    const body = panel.querySelector<HTMLElement>(".kjun-sheet-body");
    if (body) observer.observe(body);
  }
  view.addEventListener("resize", onChange);
  viewport?.addEventListener("resize", onChange);
  return () => {
    observer?.disconnect();
    view.removeEventListener("resize", onChange);
    viewport?.removeEventListener("resize", onChange);
  };
}

/** Moves the panel's height from one value to another, then hands the height back to the detent's own style. */
export function sheetAnimateHeight(panel: HTMLElement, from: number, to: number, done?: () => void) {
  cancelSheetAnimation(panel);
  const clear = () => { panel.style.removeProperty("height"); panel.style.removeProperty("transition"); done?.(); };
  if (reducedMotion() || Math.abs(from - to) < 1) { clear(); return; }
  panel.style.transition = "none";
  panel.style.height = `${from}px`;
  void panel.offsetHeight;
  panel.style.transition = "height var(--_kjun-motion-layer-enter) var(--_kjun-ease-emphasized)";
  panel.style.height = `${to}px`;
  let finished = false;
  const stop = () => {
    finished = true;
    panel.removeEventListener("transitionend", onEnd);
    clearTimeout(timer);
    if (animations.get(panel) === stop) animations.delete(panel);
  };
  const finish = () => { if (finished) return; stop(); clear(); };
  const onEnd = (event: TransitionEvent) => { if (event.target === panel && event.propertyName === "height") finish(); };
  panel.addEventListener("transitionend", onEnd);
  // transitionend never fires when the panel leaves or the transition is interrupted; allow the motion and a margin.
  const timer = setTimeout(finish, tokens.motion.layerEnter + 100);
  animations.set(panel, stop);
}

/** One drag from start to release, shared by the pointer (handle and header) and touch (body) paths. */
function sheetDragSession(target: SheetGestureTarget, startY: number, startTime: number) {
  const panel = target.panel(), overlay = target.overlay();
  if (!panel || !overlay) return null;
  cancelSheetAnimation(panel);
  const stops = measureSheetStops(panel, target.detents(), target.halfRatio);
  if (!stops.length) return null;
  const lowest = stops[0].height, highest = stops[stops.length - 1].height;
  const start = panel.getBoundingClientRect().height;
  let height = start, lastY = startY, lastTime = startTime, velocity = 0;
  overlay.setAttribute("data-dragging", "");
  panel.style.transition = "none";
  const apply = () => {
    // Above the lowest stop the panel grows or shrinks; below it the panel keeps that height and sinks.
    panel.style.height = `${Math.max(height, lowest)}px`;
    panel.style.transform = height < lowest ? `translateY(${lowest - height}px)` : "none";
    overlay.style.setProperty("--_kjun-sheet-drag", String(sheetDragFade(height, lowest)));
  };
  return {
    move(y: number, time: number) {
      height = sheetDragHeight(start, y - startY, Math.max(highest, start));
      const elapsed = time - lastTime;
      if (elapsed > 0) velocity = (y - lastY) / elapsed;
      lastY = y; lastTime = time;
      apply();
    },
    end(time: number, cancelled: boolean) {
      // A pause before letting go is not a flick.
      if (time - lastTime > 100) velocity = 0;
      overlay.removeAttribute("data-dragging");
      overlay.style.removeProperty("--_kjun-sheet-drag");
      const result = cancelled ? null : sheetRelease({ stops, height, velocity, distance: target.distance, dismissible: target.dismissible() });
      if (result === "dismiss") {
        // Hold the dropped position until the closed state has rendered, so the exit starts there instead of
        // springing back first. If the app keeps the sheet open, the panel returns to rest.
        panel.style.removeProperty("transition");
        target.onDismiss();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          panel.style.removeProperty("transform");
          panel.style.removeProperty("height");
        }));
        return;
      }
      panel.style.removeProperty("transform");
      const detent = result ?? null;
      const rest = detent ? sheetStopHeight(stops, detent) : start;
      sheetAnimateHeight(panel, Math.max(height, lowest), rest);
      if (detent) target.onSettle(detent);
    },
  };
}

/**
 * pointerdown handler for the handle and header, given that area's element. While dragging the panel follows the pointer
 * inline and the overlay carries data-dragging with --_kjun-sheet-drag (the backdrop that remains).
 */
export function sheetDragStart(target: SheetGestureTarget) {
  return (event: PointerEvent, area: HTMLElement | null) => {
    if (!area || !target.enabled() || event.button !== 0 || !event.isPrimary) return;
    // The handle is itself a button; other controls in the drag area keep their presses.
    const control = (event.target as Element | null)?.closest?.(interactive);
    if (control && control !== area) return;
    const view = area.ownerDocument.defaultView ?? window;
    let session: ReturnType<typeof sheetDragSession> = null;
    const cleanup = () => {
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", end);
      view.removeEventListener("pointercancel", end);
    };
    const move = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      if (!session) {
        const dx = next.clientX - event.clientX, dy = next.clientY - event.clientY;
        if (Math.abs(dy) < pointerDragSlop && Math.abs(dx) < pointerDragSlop) return;
        if (Math.abs(dy) <= Math.abs(dx)) { cleanup(); return; }
        session = sheetDragSession(target, event.clientY, event.timeStamp);
        if (!session) { cleanup(); return; }
        try { area.setPointerCapture(event.pointerId); } catch { /* the pointer may already be gone */ }
      }
      session.move(next.clientY, next.timeStamp);
    };
    const end = (last: PointerEvent) => {
      if (last.pointerId !== event.pointerId) return;
      cleanup();
      if (!session) return;
      session.end(last.timeStamp, last.type !== "pointerup");
      // A drag that moved is not a press: swallow the click it ends with, so the handle does not also act.
      const swallow = (click: Event) => { click.preventDefault(); click.stopPropagation(); };
      area.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => area.removeEventListener("click", swallow, { capture: true }), 0);
    };
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", end);
    view.addEventListener("pointercancel", end);
  };
}

// A scroller inside the body (a wheel, a list) keeps its own vertical drags; the body hands over only from its top.
function ownsVerticalDrag(from: Element | null, body: HTMLElement) {
  const view = body.ownerDocument.defaultView ?? window;
  for (let node = from as HTMLElement | null; node && node !== body; node = node.parentElement) {
    const overflow = view.getComputedStyle(node).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && node.scrollHeight > node.clientHeight) return true;
  }
  return body.scrollTop > 0;
}

/**
 * Touch on the body: dragging down from the top of the scroll moves the sheet instead of overscrolling, and dragging up
 * grows the sheet to its next stop before the body scrolls. Mouse and pen keep ordinary scrolling. Returns a cleanup.
 */
export function sheetBodyGesture(body: HTMLElement, target: SheetGestureTarget) {
  let startX = 0, startY = 0, decided = false, touchTarget: Element | null = null;
  let session: ReturnType<typeof sheetDragSession> = null;
  const start = (event: TouchEvent) => {
    session = null; decided = event.touches.length !== 1 || !target.enabled();
    const touch = event.touches[0];
    startX = touch.clientX; startY = touch.clientY; touchTarget = event.target as Element | null;
  };
  const move = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    if (!decided) {
      const dx = touch.clientX - startX, dy = touch.clientY - startY;
      if (Math.abs(dx) < touchSlop && Math.abs(dy) < touchSlop) return;
      decided = true;
      if (Math.abs(dy) <= Math.abs(dx)) return;
      const panel = target.panel();
      if (!panel) return;
      const stops = measureSheetStops(panel, target.detents(), target.halfRatio);
      const current = panel.getBoundingClientRect().height;
      const grows = dy < 0 && !ownsVerticalDrag(touchTarget, body) && stops.some(stop => stop.height > current + 1);
      const sinks = dy > 0 && !ownsVerticalDrag(touchTarget, body);
      if (!grows && !sinks) return;
      session = sheetDragSession(target, startY, event.timeStamp);
    }
    if (!session) return;
    event.preventDefault();
    session.move(touch.clientY, event.timeStamp);
  };
  const end = (event: TouchEvent) => {
    if (session) session.end(event.timeStamp, event.type === "touchcancel");
    session = null; decided = true;
  };
  body.addEventListener("touchstart", start, { passive: true });
  body.addEventListener("touchmove", move, { passive: false });
  body.addEventListener("touchend", end);
  body.addEventListener("touchcancel", end);
  return () => {
    if (session) session.end(performance.now(), true);
    session = null;
    body.removeEventListener("touchstart", start);
    body.removeEventListener("touchmove", move);
    body.removeEventListener("touchend", end);
    body.removeEventListener("touchcancel", end);
  };
}
