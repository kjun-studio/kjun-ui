import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { LayerScope, useLayer } from "../../../shared/package-runtime/use-layer";
import { tokens } from "@kjun-ui/tokens";
import { hasContent } from "../../../shared/package-runtime/content-presence";
import { sheetCloseStyle, sheetOverlayVars } from "../../../shared/package-runtime/sheet-geometry";
import { sheetDetentList, sheetDimmed, sheetInitialDetent, sheetNextDetent, sheetStopHeight, type SheetDetent } from "../../../shared/package-runtime/sheet-detents";
import { measureSheetSizes, measureSheetStops, observeSheetSizes, sheetAnimateHeight, sheetBodyGesture, sheetDragStart, type SheetGestureTarget } from "../../../shared/package-runtime/sheet-drag";
import { trackScrollFade } from "../../../shared/package-runtime/scroll-fade";
import { watchSheetKeyboard } from "../../../shared/package-runtime/sheet-keyboard";
import { useAfterCloseRef } from "../../../shared/package-runtime/use-after-close";
import { usePresence } from "../../../shared/package-runtime/use-presence";
import { useReducedMotion } from "./use-reduced-motion";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { DismissButton, FocusScope, Overlay, useDialog, useModalOverlay } from "react-aria";
import { KjunButton, KjunIcon } from "./button";
import { resolveFocusReturn, type FocusReturn } from "./floating-panel";
import { FeedbackLayerOutlet } from "./overlay-host";
import { useKjunPortalContainer } from "./provider";

export type KjunSheetDetent = SheetDetent;
export interface KjunSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  /** Short supporting text fixed below the title; automatically linked to aria-describedby. Ignored when header replaces the title area. */
  description?: string;
  /** Replaces the title. */
  header?: ReactNode;
  /** Secondary actions in the title row, before the close button (such as a reset button). */
  headerActions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  /** Heights the sheet rests at: auto (the content's height), half (half the window), full (the height limit). Default ["auto"]. */
  detents?: readonly KjunSheetDetent[];
  /** The detent the sheet opens at each time; the first listed by default. */
  defaultDetent?: KjunSheetDetent;
  /** The detent the app moves the sheet to; a change while open animates there. Drags and the handle still report through onDetentChange. */
  detent?: KjunSheetDetent;
  /** Called when a drag or the handle moves the sheet to another detent. */
  onDetentChange?: (detent: KjunSheetDetent) => void;
  /** The lowest detent that dims the screen behind and makes the sheet modal; below it the screen behind keeps working. Default: always. */
  dimFrom?: KjunSheetDetent;
  /** The grab handle above the header (default true). A drag on it or the header moves the sheet; pressing it closes the sheet, or steps through the detents. */
  handle?: boolean;
  /** A close button at the end of the title row (default false: the handle, a drag, the backdrop and Escape close the sheet). */
  closable?: boolean;
  closeOnOverlay?: boolean;
  closeOnEsc?: boolean;
  /** Whether dragging below the lowest detent closes the sheet (default true). */
  closeOnDrag?: boolean;
  /** Whether a drag on the body moves the sheet from the top of its scroll (default true). Turn it off when the body holds its own vertical gesture, such as a wheel or a map. */
  bodyDrag?: boolean;
  noPadding?: boolean;
  onClose?: () => void;
  /** Called once after the close finishes and the layer has left the screen (not when it mounts closed or reopens during the exit). */
  onAfterClose?: () => void;
  ariaLabel?: string;
  /** Id of the element that describes the sheet, read after its name. */
  ariaDescribedBy?: string;
  /** Read after the exit finishes; a missing target falls back to the opener or parent window. */
  returnFocus?: FocusReturn;
  /** Keeps clear of KjunProvider's safe area (default true): the content stays above the bottom inset and the sheet below the top one. */
  safeArea?: boolean;
  /** Height limit in px; by default the sheet stops the top gap short of the top safe area. */
  maxHeight?: number;
  /** Keeps the sheet above the on-screen keyboard (default true). */
  avoidKeyboard?: boolean;
}
export function KjunSheet({
  open,
  onOpenChange,
  title,
  description,
  header,
  headerActions,
  footer,
  children,
  detents,
  defaultDetent,
  detent: requestedDetent,
  onDetentChange,
  dimFrom,
  handle = true,
  closable = false,
  closeOnOverlay = true,
  closeOnEsc = true,
  closeOnDrag = true,
  bodyDrag = true,
  noPadding = false,
  onClose,
  onAfterClose,
  ariaLabel,
  ariaDescribedBy,
  returnFocus,
  safeArea = true,
  maxHeight,
  avoidKeyboard = true,
}: KjunSheetProps) {
  const m = useKjunMessages();
  const motion = usePresence(open, useReducedMotion(), tokens.motion.layerExit);
  const afterCloseRef = useAfterCloseRef(open, onAfterClose);
  const container = useKjunPortalContainer();
  const halfRatio = tokens.extensions.sheet.halfRatio;
  const list = sheetDetentList(detents);
  const requested = requestedDetent !== undefined && list.includes(requestedDetent) ? requestedDetent : undefined;
  const initial = sheetInitialDetent(list, requested ?? defaultDetent);
  const [detent, setDetent] = useState<SheetDetent>(initial);
  const [dimmed, setDimmed] = useState(!dimFrom);
  // Every opening starts at the requested or default detent before paint, so a reopened undimmed sheet never flashes the scrim.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setDetent(initial);
  }
  const close = () => {
    if (!open) return;
    onOpenChange(false);
    onClose?.();
  };
  const settle = (next: SheetDetent) => {
    setDetent(next);
    if (next !== latest.current.detent) onDetentChange?.(next);
  };
  const overlayRef = useRef<HTMLDivElement | null>(null), panelRef = useRef<HTMLDivElement | null>(null);
  // Below dimFrom Escape closes the sheet only while focus is in it: the screen behind may be using the key.
  const focused = () => !!panelRef.current?.contains(panelRef.current.ownerDocument.activeElement);
  const layer = useLayer(open, motion.present, "window", () => { if (closeOnEsc && (latest.current.dimmed || focused())) close(); },
    undefined, resolveFocusReturn(returnFocus));
  const titleId = "kjun-" + useId(), detentId = titleId + "-detent", descId = titleId + "-desc";
  const overlayNode = useCallback((node: HTMLDivElement | null) => { overlayRef.current = node; afterCloseRef(node); }, [afterCloseRef]);
  const latest = useRef({ open, active: layer.active, closeOnDrag, list, detent, dimmed, close, settle });
  latest.current = { open, active: layer.active, closeOnDrag, list, detent, dimmed, close, settle };
  const target = useRef<SheetGestureTarget>({
    overlay: () => overlayRef.current, panel: () => panelRef.current, detents: () => latest.current.list,
    halfRatio, distance: tokens.extensions.sheet.dismissDistance,
    enabled: () => latest.current.open && latest.current.active, dismissible: () => latest.current.closeOnDrag,
    onSettle: next => latest.current.settle(next), onDismiss: () => latest.current.close(),
  }).current;
  const drag = useRef(sheetDragStart(target)).current;
  const bodyCleanup = useRef<(() => void) | null>(null);
  const bodyNode = useCallback((node: HTMLDivElement | null) => {
    bodyCleanup.current?.();
    if (!node) { bodyCleanup.current = null; return; }
    const stopGesture = bodyDrag ? sheetBodyGesture(node, target) : null;
    const fade = trackScrollFade(node, () => "vertical", edges => {
      node.toggleAttribute("data-fade-start", edges.start);
      node.toggleAttribute("data-fade-end", edges.end);
    });
    bodyCleanup.current = () => { stopGesture?.(); fade.destroy(); };
  }, [target, bodyDrag]);
  // Moves to a detent from where the panel is now; notify reports it as the user's choice.
  const moveTo = (next: SheetDetent, notify: boolean) => {
    const panel = panelRef.current;
    if (panel && next !== latest.current.detent) {
      const stops = measureSheetStops(panel, list, halfRatio);
      sheetAnimateHeight(panel, panel.getBoundingClientRect().height, sheetStopHeight(stops, next));
    }
    if (notify) settle(next); else setDetent(next);
  };
  const opened = useRef(open);
  useEffect(() => {
    const justOpened = open && !opened.current;
    opened.current = open;
    if (!open || justOpened || !requested || requested === latest.current.detent) return;
    moveTo(requested, false);
  }, [open, requested]); // eslint-disable-line react-hooks/exhaustive-deps
  // Whether this detent dims and isolates: measured before paint and re-checked on panel/viewport size changes.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!dimFrom) { setDimmed(true); return; }
    if (!panel) return;
    const sync = () => setDimmed(sheetDimmed(detent, dimFrom, measureSheetSizes(panel, halfRatio)));
    sync();
    return observeSheetSizes(panel, sync);
  }, [detent, dimFrom, motion.present, halfRatio, maxHeight, safeArea]);
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!open || !avoidKeyboard || !overlay) return;
    return watchSheetKeyboard(overlay);
  }, [open, avoidKeyboard, motion.present]);
  // Retain inactive content without retaining its focus trap or outside isolation; below dimFrom there is none either.
  const modal = motion.present && layer.active && dimmed;
  const { modalProps } = useModalOverlay({ isDismissable: closeOnOverlay && open, isKeyboardDismissDisabled: layer.keyboardManaged || !closeOnEsc },
    { isOpen: modal, close, open: () => {}, setOpen: () => {}, toggle: () => {}, point: null, setPoint: () => {} }, panelRef);
  // Without a title, description or header only the actions remain: no title band, no empty heading.
  const customHeader = hasContent(header);
  const desc = !customHeader ? description?.trim() : undefined;
  const named = !!title || customHeader;
  const titled = named || !!desc, actions = hasContent(headerActions);
  const explicitLabel = ariaLabel?.trim();
  const describedBy = [ariaDescribedBy, desc ? descId : undefined].filter(Boolean).join(" ") || undefined;
  const steps = list.length > 1;
  // A lone detent's handle closes the sheet, so it only acts while a drag may close it too.
  const pressable = steps || closeOnDrag;
  const pressHandle = () => {
    const panel = panelRef.current;
    if (!steps) { close(); return; }
    if (!panel) return;
    moveTo(sheetNextDetent(measureSheetStops(panel, list, halfRatio), detent), true);
  };
  // Below dimFrom the sheet is not in the modal stack, so its own Escape handling (without a KjunProvider) is here.
  const keyDown = (event: ReactKeyboardEvent) => {
    if (event.key === "Escape" && !modal && !layer.keyboardManaged && closeOnEsc && open) { event.stopPropagation(); close(); }
  };
  const dragProps = { onPointerDown: (event: ReactPointerEvent) => drag(event.nativeEvent, event.currentTarget as HTMLElement), "data-drag": "" };
  if (container === null || !motion.present) return null;
  return (
    <LayerScope.Provider value={layer.id}>
    <Overlay portalContainer={container} disableFocusManagement isExiting={!layer.active}>
    <FocusScope contain={modal && open} restoreFocus>
    <div
      ref={overlayNode}
      style={{ zIndex: layer.zIndex, ...sheetOverlayVars({ safeArea, maxHeight }) }}
      className="kjun-scope kjun-sheet-overlay"
      data-motion="sheet" data-motion-open={String(motion.active)} data-undimmed={dimmed ? undefined : ""}
      inert={!open || !layer.active}
    >
      <div ref={panelRef} {...modalProps} className="kjun-sheet" data-detent={detent === "auto" ? undefined : detent}
        style={{ zIndex: layer.state.zIndex(layer.id, "content") }}>
        {closeOnOverlay && dimmed && <DismissButton onDismiss={close} />}
        <SheetDialog
          aria-label={explicitLabel || (named ? undefined : m.panel)}
          aria-labelledby={explicitLabel || !named ? undefined : titleId}
          aria-describedby={describedBy}
          aria-modal={dimmed ? "true" : undefined}
          onKeyDown={keyDown}
          rootRef={node => { const entry = layer.state.entries.get(layer.id); if (entry) entry.root = node; }}
        >
          {handle && (pressable
            ? <button type="button" className="kjun-sheet-handle" aria-label={steps ? m.resizeSheet : m.close}
              aria-describedby={steps ? detentId : undefined} onClick={pressHandle} {...dragProps}>
              <span />{steps && <span id={detentId} className="kjun-sr-only">{m.sheetDetent(detent)}</span>}
            </button>
            : <div className="kjun-sheet-handle" aria-hidden="true" {...dragProps}><span /></div>)}
          {(titled || closable || actions) && (
            <div className="kjun-sheet-header" data-bare={titled ? undefined : ""} data-described={title && desc ? "" : undefined} {...dragProps}>
              {titled && (
                <div className="kjun-sheet-title" id={customHeader ? titleId : undefined}>
                  {customHeader ? header : (
                    <>
                      {title && <h2 id={titleId}>{title}</h2>}
                      {desc && <p id={descId} className="kjun-sheet-description">{desc}</p>}
                    </>
                  )}
                </div>
              )}
              {(actions || closable) && (
                <div className="kjun-sheet-actions" data-closable={closable ? "" : undefined}>
                  {actions && headerActions}
                  {closable && (
                    <KjunButton size="sm" variant="ghost" ariaLabel={m.close} onClick={close} className="kjun-sheet-close" style={sheetCloseStyle}>
                      <KjunIcon name="x" size={tokens.extensions.sheet.closeIconSize} />
                    </KjunButton>
                  )}
                </div>
              )}
            </div>
          )}
          <div ref={bodyNode} className="kjun-sheet-body" data-no-padding={noPadding ? "" : undefined}>
            {children}
          </div>
          {hasContent(footer) && <div className="kjun-sheet-footer">{footer}</div>}
          <FeedbackLayerOutlet />
        </SheetDialog>
      </div>
    </div>
    </FocusScope>
    </Overlay>
    </LayerScope.Provider>
  );
}

/** The dialog element: mounted with the sheet, so react-aria moves focus into it on each opening. */
function SheetDialog({ children, onKeyDown, rootRef, "aria-modal": ariaModal, ...labels }: {
  children: ReactNode; onKeyDown: (event: ReactKeyboardEvent) => void; rootRef: (node: HTMLElement | null) => void;
  "aria-label"?: string; "aria-labelledby"?: string; "aria-describedby"?: string; "aria-modal"?: "true";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const { dialogProps } = useDialog(labels, ref);
  return (
    <section {...dialogProps} aria-modal={ariaModal} onKeyDown={onKeyDown} className="kjun-sheet-dialog" ref={node => { ref.current = node; rootRef(node); }}>
      {children}
    </section>
  );
}
