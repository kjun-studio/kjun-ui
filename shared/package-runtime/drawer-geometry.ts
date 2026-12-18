// Side drawer frame on Native: what the keyboard covers and the safe areas. Keyboard helpers serve the sheet too.
import { tokens } from "@kjun-ui/tokens";

/** The web close button: a 32px square with its own radius. Inline, because the button sets its size and radius inline. */
export const drawerCloseStyle = { borderRadius: tokens.extensions.drawer.closeRadius, width: tokens.extensions.drawer.closeSize,
  height: tokens.extensions.drawer.closeSize, padding: 0 };
export type DrawerPosition = "left" | "right";
export interface DrawerFrameInput {
  windowHeight: number;
  safeAreaTop: number;
  safeAreaBottom: number;
  /** Height of the window the keyboard covers (0 when hidden). */
  keyboard: number;
}
export interface DrawerFrame { height: number; paddingTop: number; paddingBottom: number }

/**
 * Keyboard events a drawer listens to. Android reports only after the keyboard moved; edge-to-edge
 * windows no longer resize for it (adjustResize), so drawers and sheets make room themselves there too.
 */
export function keyboardEvents(os: string) {
  if (os === "ios") return { show: "keyboardWillShow", hide: "keyboardWillHide" } as const;
  if (os === "android") return { show: "keyboardDidShow", hide: "keyboardDidHide" } as const;
  return null;
}
/**
 * The part of the modal root the keyboard covers. Measured against the root, a window the platform
 * already resized ends at or above the keyboard and gives 0, so a layer never makes room twice.
 */
export function keyboardOverlap(rootHeight: number, keyboardScreenY: number) {
  return Math.max(0, rootHeight - keyboardScreenY);
}

/** A side drawer fills the part of the window the keyboard leaves, padded clear of the safe areas. */
export function drawerFrame({ windowHeight, safeAreaTop, safeAreaBottom, keyboard }: DrawerFrameInput): DrawerFrame {
  // The keyboard covers the bottom safe area while it shows.
  return { height: windowHeight - keyboard, paddingTop: safeAreaTop, paddingBottom: keyboard > 0 ? 0 : safeAreaBottom };
}

/** Web overlay variables read by the drawer CSS (tokens controls.css). */
export function drawerOverlayVars({ safeArea = true }: { safeArea?: boolean }) {
  return {
    // The scope's safe area (see safe-area.ts), or none where the app already reserved it.
    "--_kjun-drawer-safe-top": safeArea ? "var(--_kjun-safe-area-top)" : "0px",
    "--_kjun-drawer-safe-bottom": safeArea ? "var(--_kjun-safe-area-bottom)" : "0px",
  } as Record<string, string>;
}
