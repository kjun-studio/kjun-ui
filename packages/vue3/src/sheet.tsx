import { useKjunMessages } from "./runtime/messages";
import { Teleport, ref, watch, onBeforeUnmount, type ExtractPublicPropTypes, type PropType, type SlotsType, type VNodeChild } from "vue";
import { defineComponent } from "./runtime/component";
import { tokens } from "@kjun-ui/tokens";
import { sheetCloseStyle, sheetOverlayVars } from "../../../shared/package-runtime/sheet-geometry";
import { sheetDetentList, sheetInitialDetent, sheetNextDetent, sheetStopHeight, type SheetDetent } from "../../../shared/package-runtime/sheet-detents";
import { measureSheetStops, sheetAnimateHeight, sheetBodyGesture, sheetDragStart, type SheetGestureTarget } from "../../../shared/package-runtime/sheet-drag";
import { KjunButton, KjunIcon } from "./button";
import { focusReturnProp, readFocusReturn, usePortalTarget } from "./floating-panel";
import { useKjunId } from "./input";
import { DismissButton, bindWindowRoot, useOutsidePress, useWindowLayer } from "./modal";
import { FeedbackLayerOutlet } from "./overlay-host";
import { useModalOverlay } from "./runtime/modal";
import { hasContent } from "./runtime/slots";
import { css } from "./runtime/style";

export type KjunSheetDetent = SheetDetent;
const kjunSheetProps = {
  open: { type: Boolean, required: true },
  title: { type: String, default: undefined },
  /** Heights the sheet rests at: auto (the content's height), half (half the window), full (the height limit). Default ["auto"]. */
  detents: { type: Array as PropType<readonly KjunSheetDetent[]>, default: undefined },
  /** The detent the sheet opens at each time; the first listed by default. */
  defaultDetent: { type: String as PropType<KjunSheetDetent>, default: undefined },
  /** The grab handle above the header. A drag on it or the header moves the sheet; pressing it closes the sheet, or steps through the detents. */
  handle: { type: Boolean, default: true },
  /** A close button at the end of the title row (off: the handle, a drag, the backdrop and Escape close the sheet). */
  closable: { type: Boolean, default: false },
  closeOnOverlay: { type: Boolean, default: true },
  closeOnEsc: { type: Boolean, default: true },
  /** Whether dragging below the lowest detent closes the sheet. */
  closeOnDrag: { type: Boolean, default: true },
  /** Whether a drag on the body moves the sheet from the top of its scroll. Turn it off when the body holds its own vertical gesture, such as a wheel or a map. */
  bodyDrag: { type: Boolean, default: true },
  noPadding: { type: Boolean, default: false },
  ariaLabel: { type: String, default: undefined },
  /** Id of the element that describes the sheet, read after its name. */
  ariaDescribedBy: { type: String, default: undefined },
  /** Read after the exit finishes; a missing target falls back to the opener or parent window. */
  returnFocus: focusReturnProp,
  /** Keeps clear of KjunProvider's safe area: the content stays above the bottom inset and the sheet below the top one. */
  safeArea: { type: Boolean, default: true },
  /** Height limit in px; by default the sheet stops the top gap short of the top safe area. */
  maxHeight: { type: Number, default: undefined },
} as const;
export type KjunSheetProps = ExtractPublicPropTypes<typeof kjunSheetProps>;
/** v-model:open. Slots: default (body), header (replaces the title), headerActions (before the close button), footer.
 * Events: close, after-close, detent-change. */
export const KjunSheet = defineComponent({
  name: "KjunSheet",
  props: kjunSheetProps,
  emits: { "update:open": (_open: boolean) => true, close: () => true, "after-close": () => true, "detent-change": (_detent: KjunSheetDetent) => true },
  slots: Object as SlotsType<{
    default?: () => VNodeChild;
    header?: () => VNodeChild;
    headerActions?: () => VNodeChild;
    footer?: () => VNodeChild;
  }>,
  setup(props, { slots, emit }) {
    const m = useKjunMessages();
    const target = usePortalTarget();
    const list = () => sheetDetentList(props.detents);
    const detent = ref<SheetDetent>(sheetInitialDetent(list(), props.defaultDetent));
    // Every opening starts at the default detent.
    watch(() => props.open, open => { if (open) detent.value = sheetInitialDetent(list(), props.defaultDetent); });
    const close = () => { if (!props.open) return; emit("update:open", false); emit("close"); };
    const settle = (next: SheetDetent) => {
      if (next !== detent.value) emit("detent-change", next);
      detent.value = next;
    };
    const { motion, layer } = useWindowLayer(() => props.open, close, () => props.closeOnEsc, tokens.motion.layerExit, () => emit("after-close"),
      () => readFocusReturn(props.returnFocus));
    const titleId = useKjunId("kjun-");
    const overlay = ref<HTMLElement | null>(null), panel = ref<HTMLElement | null>(null), dialog = ref<HTMLElement | null>(null);
    // Keep the page isolated until the exit finishes; only the panel content becomes inert on close.
    useModalOverlay(overlay, dialog, () => motion.present() && layer.active.value);
    const press = useOutsidePress(() => panel.value, () => props.closeOnOverlay && props.open && layer.active.value, close);
    const rootRef = bindWindowRoot(layer);
    const gesture: SheetGestureTarget = {
      overlay: () => overlay.value, panel: () => panel.value, detents: list,
      halfRatio: tokens.extensions.sheet.halfRatio, distance: tokens.extensions.sheet.dismissDistance,
      enabled: () => props.open && layer.active.value, dismissible: () => props.closeOnDrag, onSettle: settle, onDismiss: close,
    };
    const drag = sheetDragStart(gesture);
    let body: HTMLElement | null = null, bodyCleanup: (() => void) | null = null;
    const bodyRef = (node: unknown) => {
      if (node === body) return;
      bodyCleanup?.();
      body = node as HTMLElement | null;
      bodyCleanup = body ? sheetBodyGesture(body, { ...gesture, enabled: () => props.bodyDrag && gesture.enabled() }) : null;
    };
    onBeforeUnmount(() => bodyCleanup?.());
    const pressHandle = () => {
      const steps = list().length > 1;
      if (!steps) { close(); return; }
      if (!panel.value) return;
      const stops = measureSheetStops(panel.value, list(), tokens.extensions.sheet.halfRatio);
      const next = sheetNextDetent(stops, detent.value);
      sheetAnimateHeight(panel.value, panel.value.getBoundingClientRect().height, sheetStopHeight(stops, next));
      settle(next);
    };
    return () => {
      const to = target();
      if (to === null || !motion.present()) return null;
      const header = slots.header?.(), footer = slots.footer?.(), headerActions = slots.headerActions?.();
      // Without a title or header only the actions remain: no title band, no empty heading.
      const titled = !!props.title || hasContent(header), actions = hasContent(headerActions);
      const explicitLabel = props.ariaLabel?.trim();
      const steps = list().length > 1;
      // A lone detent's handle closes the sheet, so it only acts while a drag may close it too.
      const pressable = steps || props.closeOnDrag;
      const dragProps = { onPointerdown: (event: PointerEvent) => drag(event, event.currentTarget as HTMLElement), "data-drag": "" };
      return (
        <Teleport to={to}>
          <div ref={overlay} class="kjun-scope kjun-sheet-overlay" data-motion="sheet" data-motion-open={String(motion.active())}
            inert={!layer.active.value} style={{ zIndex: layer.zIndex.value, ...sheetOverlayVars(props) }} {...press}>
            <div ref={panel} class="kjun-sheet" inert={!props.open} data-detent={detent.value === "auto" ? undefined : detent.value}
              style={css({ zIndex: layer.state.zIndex(layer.id, "content") })}>
              <DismissButton onDismiss={close} />
              <section ref={(node: unknown) => { dialog.value = node as HTMLElement | null; rootRef(node); }} class="kjun-sheet-dialog" role="dialog" tabindex={-1}
                aria-label={explicitLabel || (titled ? undefined : m.value.panel)} aria-labelledby={explicitLabel || !titled ? undefined : titleId}
                aria-describedby={props.ariaDescribedBy}>
                {props.handle && (pressable
                  ? <button type="button" class="kjun-sheet-handle" aria-label={steps ? m.value.resizeSheet : m.value.close} onClick={pressHandle} {...dragProps}><span /></button>
                  : <div class="kjun-sheet-handle" aria-hidden="true" {...dragProps}><span /></div>)}
                {(titled || props.closable || actions) && (
                  <div class="kjun-sheet-header" data-bare={titled ? undefined : ""} {...dragProps}>
                    {titled && <div class="kjun-sheet-title" id={titleId}>{hasContent(header) ? header : <h2>{props.title}</h2>}</div>}
                    {(actions || props.closable) && (
                      <div class="kjun-sheet-actions">
                        {actions && headerActions}
                        {props.closable && (
                          <KjunButton size="sm" variant="ghost" ariaLabel={m.value.close} onClick={close} class="kjun-sheet-close" style={css(sheetCloseStyle)}>
                            <KjunIcon name="x" size={tokens.extensions.sheet.closeIconSize} />
                          </KjunButton>
                        )}
                      </div>
                    )}
                  </div>
                )}
                <div ref={bodyRef} class="kjun-sheet-body" data-no-padding={props.noPadding ? "" : undefined}>{slots.default?.()}</div>
                {hasContent(footer) && <div class="kjun-sheet-footer">{footer}</div>}
                <FeedbackLayerOutlet />
              </section>
            </div>
          </div>
        </Teleport>
      );
    };
  },
});
