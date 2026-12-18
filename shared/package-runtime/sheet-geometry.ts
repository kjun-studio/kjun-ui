// Sheet frame: the height limit, the bottom safe area and what the keyboard covers. Shared by every platform.
import { tokens } from "@kjun-ui/tokens";

/** The close button: a square with its own radius, inline because the button sets its size and radius inline. */
export const sheetCloseStyle = { borderRadius: tokens.extensions.sheet.closeRadius, width: tokens.extensions.sheet.closeSize,
  height: tokens.extensions.sheet.closeSize, padding: 0 };

export interface SheetFrameInput {
  windowHeight: number;
  safeAreaTop: number;
  safeAreaBottom: number;
  /** Space the sheet leaves at the top edge, below the top safe area. */
  gap: number;
  /** Height of the window the keyboard covers (0 when hidden). */
  keyboard: number;
  maxHeight?: number;
}
export interface SheetFrame { maxHeight: number; paddingBottom: number; lift: number }

/** The sheet's height limit, its bottom padding, and how far the keyboard lifts it. */
export function sheetFrame({ windowHeight, safeAreaTop, safeAreaBottom, gap, keyboard, maxHeight }: SheetFrameInput): SheetFrame {
  const visible = windowHeight - keyboard;
  // The keyboard covers the bottom safe area while it shows.
  const paddingBottom = keyboard > 0 ? 0 : safeAreaBottom;
  const limit = maxHeight ?? visible - safeAreaTop - gap;
  return { maxHeight: Math.max(0, Math.min(limit, visible)), paddingBottom, lift: keyboard };
}

/** Web overlay variables read by the sheet CSS (tokens sheet.css). */
export function sheetOverlayVars({ safeArea = true, maxHeight }: { safeArea?: boolean | undefined; maxHeight?: number | undefined }) {
  return {
    // The scope's safe area (see safe-area.ts), or none where the app already reserved it.
    "--_kjun-sheet-safe-top": safeArea ? "var(--_kjun-safe-area-top)" : "0px",
    "--_kjun-sheet-safe-bottom": safeArea ? "var(--_kjun-safe-area-bottom)" : "0px",
    ...(maxHeight === undefined ? {} : { "--_kjun-sheet-max-height": `min(${maxHeight}px, var(--_kjun-sheet-visible, 100dvh))` }),
  } as Record<string, string>;
}
