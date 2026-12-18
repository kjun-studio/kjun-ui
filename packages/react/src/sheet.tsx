import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { LayerScope, useLayer } from "../../../shared/package-runtime/use-layer";
import { tokens } from "@kjun-ui/tokens";
import { hasContent } from "../../../shared/package-runtime/content-presence";
import { sheetCloseStyle, sheetOverlayVars } from "../../../shared/package-runtime/sheet-geometry";
import { sheetDetentList, sheetInitialDetent, sheetNextDetent, sheetStopHeight, type SheetDetent } from "../../../shared/package-runtime/sheet-detents";
import { measureSheetStops, sheetAnimateHeight, sheetBodyGesture, sheetDragStart, type SheetGestureTarget } from "../../../shared/package-runtime/sheet-drag";
import { useAfterCloseRef } from "../../../shared/package-runtime/use-after-close";
import { usePresence } from "../../../shared/package-runtime/use-presence";
import { useReducedMotion } from "./use-reduced-motion";
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import { KjunButton, KjunIcon } from "./button";
import { resolveFocusReturn, type FocusReturn } from "./floating-panel";
import { FeedbackLayerOutlet } from "./overlay-host";
import { useKjunPortalContainer } from "./provider";

export type KjunSheetDetent = SheetDetent;
export interface KjunSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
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
  /** Called when a drag or the handle moves the sheet to another detent. */
  onDetentChange?: (detent: KjunSheetDetent) => void;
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
}
export function KjunSheet({
  open,
  onOpenChange,
  title,
  header,
  headerActions,
  footer,
  children,
  detents,
  defaultDetent,
  onDetentChange,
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
}: KjunSheetProps) {
  const m = useKjunMessages();
  const motion = usePresence(open, useReducedMotion(), tokens.motion.layerExit);
  const afterCloseRef = useAfterCloseRef(open, onAfterClose);
  const container = useKjunPortalContainer();
  const list = sheetDetentList(detents);
  const initial = sheetInitialDetent(list, defaultDetent);
  const [detent, setDetent] = useState<SheetDetent>(initial);
  // Every opening starts at the default detent.
  useEffect(() => { if (open) setDetent(initial); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => {
    if (!open) return;
    onOpenChange(false);
    onClose?.();
  };
  const settle = (next: SheetDetent) => {
    setDetent(next);
    if (next !== latest.current.detent) onDetentChange?.(next);
  };
  const layer = useLayer(open, motion.present, "window", () => { if (closeOnEsc) close(); }, undefined, resolveFocusReturn(returnFocus));
  const titleId = "kjun-" + useId();
  const overlayRef = useRef<HTMLDivElement | null>(null), panelRef = useRef<HTMLDivElement | null>(null);
  const overlayNode = useCallback((node: HTMLDivElement | null) => { overlayRef.current = node; afterCloseRef(node); }, [afterCloseRef]);
  const latest = useRef({ open, active: layer.active, closeOnDrag, list, detent, close, settle });
  latest.current = { open, active: layer.active, closeOnDrag, list, detent, close, settle };
  const target = useRef<SheetGestureTarget>({
    overlay: () => overlayRef.current, panel: () => panelRef.current, detents: () => latest.current.list,
    halfRatio: tokens.extensions.sheet.halfRatio, distance: tokens.extensions.sheet.dismissDistance,
    enabled: () => latest.current.open && latest.current.active, dismissible: () => latest.current.closeOnDrag,
    onSettle: next => latest.current.settle(next), onDismiss: () => latest.current.close(),
  }).current;
  const drag = useRef(sheetDragStart(target)).current;
  const bodyCleanup = useRef<(() => void) | null>(null);
  const bodyNode = useCallback((node: HTMLDivElement | null) => {
    bodyCleanup.current?.();
    bodyCleanup.current = node && bodyDrag ? sheetBodyGesture(node, target) : null;
  }, [target, bodyDrag]);
  // Without a title or header only the actions remain: no title band, no empty heading.
  const titled = !!title || hasContent(header), actions = hasContent(headerActions);
  const explicitLabel = ariaLabel?.trim();
  const steps = list.length > 1;
  // A lone detent's handle closes the sheet, so it only acts while a drag may close it too.
  const pressable = steps || closeOnDrag;
  const pressHandle = () => {
    const panel = panelRef.current;
    if (!steps) { close(); return; }
    if (!panel) return;
    const stops = measureSheetStops(panel, list, tokens.extensions.sheet.halfRatio);
    const next = sheetNextDetent(stops, detent);
    sheetAnimateHeight(panel, panel.getBoundingClientRect().height, sheetStopHeight(stops, next));
    settle(next);
  };
  const dragProps = { onPointerDown: (event: ReactPointerEvent) => drag(event.nativeEvent, event.currentTarget as HTMLElement), "data-drag": "" };
  if (container === null) return null;
  return (
    <LayerScope.Provider value={layer.id}>
    <ModalOverlay
      ref={overlayNode}
      style={{ zIndex: layer.zIndex, ...sheetOverlayVars({ safeArea, maxHeight }) }}
      // Retain inactive content without retaining its focus trap or outside isolation.
      isOpen={motion.present && layer.active}
      isExiting={motion.present && !layer.active}
      onOpenChange={(v) => {
        if (!v) close();
      }}
      isDismissable={closeOnOverlay}
      isKeyboardDismissDisabled={layer.keyboardManaged || !closeOnEsc}
      UNSTABLE_portalContainer={container}
      className="kjun-scope kjun-sheet-overlay"
      data-motion="sheet" data-motion-open={String(motion.active)} inert={!open || !layer.active}
    >
      <Modal ref={panelRef} className="kjun-sheet" data-detent={detent === "auto" ? undefined : detent}
        style={{ zIndex: layer.state.zIndex(layer.id, "content") }}>
        <Dialog
          aria-label={explicitLabel || (titled ? undefined : m.panel)}
          aria-labelledby={explicitLabel || !titled ? undefined : titleId}
          aria-describedby={ariaDescribedBy}
          className="kjun-sheet-dialog"
          ref={node => { const entry = layer.state.entries.get(layer.id); if (entry) entry.root = node; }}
        >
          {handle && (pressable
            ? <button type="button" className="kjun-sheet-handle" aria-label={steps ? m.resizeSheet : m.close} onClick={pressHandle} {...dragProps}><span /></button>
            : <div className="kjun-sheet-handle" aria-hidden="true" {...dragProps}><span /></div>)}
          {(titled || closable || actions) && (
            <div className="kjun-sheet-header" data-bare={titled ? undefined : ""} {...dragProps}>
              {titled && <div className="kjun-sheet-title" id={titleId}>{hasContent(header) ? header : <h2>{title}</h2>}</div>}
              {(actions || closable) && (
                <div className="kjun-sheet-actions">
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
        </Dialog>
      </Modal>
    </ModalOverlay>
    </LayerScope.Provider>
  );
}
