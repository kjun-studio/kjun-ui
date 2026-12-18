// The on-screen keyboard on the web: browsers shrink only the visual viewport, so a fixed sheet would sit under the
// keyboard. React and Vue 3 bind the same watcher; Native measures the keyboard itself (keyboard-shown.ts).

/** Less than this between the layout and visual viewports is browser chrome (a collapsing address bar), not a keyboard. */
const keyboardMinimum = 80;

export interface SheetViewport {
  /** The layout viewport's height (window.innerHeight). */
  innerHeight: number;
  /** visualViewport.height, visualViewport.offsetTop and visualViewport.scale. */
  height: number;
  offsetTop: number;
  scale: number;
}

/** How much of the layout viewport's bottom the keyboard covers (0 when hidden or while pinch-zoomed), and the height above it. */
export function sheetKeyboardInset({ innerHeight, height, offsetTop, scale }: SheetViewport) {
  const covered = Math.round(innerHeight - height - offsetTop);
  if (scale > 1.01 || covered < keyboardMinimum) return { keyboard: 0, visible: innerHeight };
  return { keyboard: covered, visible: Math.round(height) };
}

/**
 * While the keyboard shows, the overlay carries data-keyboard with --_kjun-sheet-keyboard (lifts the sheet above it) and
 * --_kjun-sheet-visible (the height that caps the sheet and sizes its half detent). Returns a cleanup.
 */
export function watchSheetKeyboard(overlay: HTMLElement) {
  const view = overlay.ownerDocument.defaultView, viewport = view?.visualViewport;
  if (!view || !viewport) return () => {};
  const clear = () => {
    overlay.removeAttribute("data-keyboard");
    overlay.style.removeProperty("--_kjun-sheet-keyboard");
    overlay.style.removeProperty("--_kjun-sheet-visible");
  };
  const update = () => {
    const { keyboard, visible } = sheetKeyboardInset({ innerHeight: view.innerHeight, height: viewport.height,
      offsetTop: viewport.offsetTop, scale: viewport.scale });
    if (!keyboard) { clear(); return; }
    overlay.setAttribute("data-keyboard", "");
    overlay.style.setProperty("--_kjun-sheet-keyboard", `${keyboard}px`);
    overlay.style.setProperty("--_kjun-sheet-visible", `${visible}px`);
  };
  update();
  viewport.addEventListener("resize", update);
  viewport.addEventListener("scroll", update);
  return () => {
    viewport.removeEventListener("resize", update);
    viewport.removeEventListener("scroll", update);
    clear();
  };
}
