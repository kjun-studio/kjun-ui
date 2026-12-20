import { useKjunMessages } from "./runtime/messages";
import { Teleport, ref, watch, watchEffect, onBeforeUnmount, type ExtractPublicPropTypes, type PropType, type SlotsType, type VNodeChild } from "vue";
import { defineComponent } from "./runtime/component";
import { tokens } from "@kjun-ui/tokens";
import { sheetCloseStyle, sheetOverlayVars } from "../../../shared/package-runtime/sheet-geometry";
import { sheetDetentList, sheetDimmed, sheetInitialDetent, sheetNextDetent, sheetStopHeight, type SheetDetent } from "../../../shared/package-runtime/sheet-detents";
import { measureSheetSizes, measureSheetStops, observeSheetSizes, sheetAnimateHeight, sheetBodyGesture, sheetDragStart, type SheetGestureTarget } from "../../../shared/package-runtime/sheet-drag";
import { trackScrollFade } from "../../../shared/package-runtime/scroll-fade";
import { watchSheetKeyboard } from "../../../shared/package-runtime/sheet-keyboard";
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
  /** Short supporting text fixed below the title; automatically linked to aria-describedby. Ignored when the header slot replaces the title area. */
  description: { type: String, default: undefined },
  /** Heights the sheet rests at: auto (the content's height), half (half the window), full (the height limit). Default ["auto"]. */
  detents: { type: Array as PropType<readonly KjunSheetDetent[]>, default: undefined },
  /** The detent the sheet opens at each time; the first listed by default. */
  defaultDetent: { type: String as PropType<KjunSheetDetent>, default: undefined },
  /** v-model:detent. The detent the app moves the sheet to; a change while open animates there. Drags and the handle emit update:detent and detent-change. */
  detent: { type: String as PropType<KjunSheetDetent>, default: undefined },
  /** The lowest detent that dims the screen behind and makes the sheet modal; below it the screen behind keeps working. Default: always. */
  dimFrom: { type: String as PropType<KjunSheetDetent>, default: undefined },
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
  /** Keeps the sheet above the on-screen keyboard. */
  avoidKeyboard: { type: Boolean, default: true },
} as const;
export type KjunSheetProps = ExtractPublicPropTypes<typeof kjunSheetProps>;
/** v-model:open, v-model:detent. Slots: default (body), header (replaces the title), headerActions (before the close button), footer.
 * Events: close, after-close, detent-change. */
export const KjunSheet = defineComponent({
  name: "KjunSheet",
  props: kjunSheetProps,
  emits: { "update:open": (_open: boolean) => true, close: () => true, "after-close": () => true, "detent-change": (_detent: KjunSheetDetent) => true,
    "update:detent": (_detent: KjunSheetDetent) => true },
  slots: Object as SlotsType<{
    default?: () => VNodeChild;
    header?: () => VNodeChild;
    headerActions?: () => VNodeChild;
    footer?: () => VNodeChild;
  }>,
  setup(props, { slots, emit }) {
    const m = useKjunMessages();
    const target = usePortalTarget();
    const halfRatio = tokens.extensions.sheet.halfRatio;
    const list = () => sheetDetentList(props.detents);
    const requested = () => props.detent !== undefined && list().includes(props.detent) ? props.detent : undefined;
    const initial = () => sheetInitialDetent(list(), requested() ?? props.defaultDetent);
    const detent = ref<SheetDetent>(initial());
    const dimmed = ref(!props.dimFrom);
    // Every opening starts at the requested or default detent.
    watch(() => props.open, open => { if (open) detent.value = initial(); });
    const close = () => { if (!props.open) return; emit("update:open", false); emit("close"); };
    const settle = (next: SheetDetent) => {
      if (next !== detent.value) { emit("update:detent", next); emit("detent-change", next); }
      detent.value = next;
    };
    // Below dimFrom Escape closes the sheet only while focus is in it: the screen behind may be using the key.
    const focused = () => !!panel.value?.contains(panel.value.ownerDocument.activeElement);
    const { motion, layer } = useWindowLayer(() => props.open, close, () => props.closeOnEsc && (dimmed.value || focused()), tokens.motion.layerExit,
      () => emit("after-close"), () => readFocusReturn(props.returnFocus));
    const titleId = useKjunId("kjun-"), detentId = titleId + "-detent", descId = titleId + "-desc";
    const overlay = ref<HTMLElement | null>(null), panel = ref<HTMLElement | null>(null), dialog = ref<HTMLElement | null>(null);
    // Keep the page isolated until the exit finishes; only the panel content becomes inert on close. Below dimFrom the
    // page stays usable: no isolation and no closing on an outside press.
    useModalOverlay(overlay, dialog, () => motion.present() && layer.active.value && dimmed.value);
    const press = useOutsidePress(() => panel.value, () => props.closeOnOverlay && props.open && layer.active.value && dimmed.value, close);
    // Whether this detent dims and isolates, measured once the panel has laid out and re-checked on panel/viewport size changes.
    watch([detent, () => props.dimFrom, () => props.maxHeight, () => props.safeArea, panel], (_values, _old, onCleanup) => {
      if (!props.dimFrom) { dimmed.value = true; return; }
      const node = panel.value;
      if (!node) return;
      const sync = () => { dimmed.value = sheetDimmed(detent.value, props.dimFrom, measureSheetSizes(node, halfRatio)); };
      sync();
      onCleanup(observeSheetSizes(node, sync));
    }, { flush: "post", immediate: true });
    // Undimmed there is no isolation to move focus, so the opening moves it into the dialog, as react-aria's Dialog does.
    watch(() => props.open && dialog.value, scope => {
      if (scope && !dimmed.value && !scope.contains(scope.ownerDocument.activeElement)) scope.focus({ preventScroll: true });
    }, { flush: "post" });
    watchEffect(onCleanup => {
      const node = overlay.value;
      if (!props.open || !props.avoidKeyboard || !node) return;
      onCleanup(watchSheetKeyboard(node));
    }, { flush: "post" });
    const rootRef = bindWindowRoot(layer);
    const gesture: SheetGestureTarget = {
      overlay: () => overlay.value, panel: () => panel.value, detents: list,
      halfRatio, distance: tokens.extensions.sheet.dismissDistance,
      enabled: () => props.open && layer.active.value, dismissible: () => props.closeOnDrag, onSettle: settle, onDismiss: close,
    };
    const drag = sheetDragStart(gesture);
    let body: HTMLElement | null = null, bodyCleanup: (() => void) | null = null;
    const bodyRef = (node: unknown) => {
      if (node === body) return;
      bodyCleanup?.();
      body = node as HTMLElement | null;
      if (!body) { bodyCleanup = null; return; }
      const el = body;
      const stopGesture = sheetBodyGesture(el, { ...gesture, enabled: () => props.bodyDrag && gesture.enabled() });
      const fade = trackScrollFade(el, () => "vertical", edges => {
        el.toggleAttribute("data-fade-start", edges.start);
        el.toggleAttribute("data-fade-end", edges.end);
      });
      bodyCleanup = () => { stopGesture(); fade.destroy(); };
    };
    onBeforeUnmount(() => bodyCleanup?.());
    // Moves to a detent from where the panel is now; notify reports it as the user's choice.
    const moveTo = (next: SheetDetent, notify: boolean) => {
      if (panel.value && next !== detent.value) {
        const stops = measureSheetStops(panel.value, list(), halfRatio);
        sheetAnimateHeight(panel.value, panel.value.getBoundingClientRect().height, sheetStopHeight(stops, next));
      }
      if (notify) settle(next); else detent.value = next;
    };
    watch(requested, next => { if (props.open && next && next !== detent.value) moveTo(next, false); });
    const pressHandle = () => {
      const steps = list().length > 1;
      if (!steps) { close(); return; }
      if (!panel.value) return;
      moveTo(sheetNextDetent(measureSheetStops(panel.value, list(), halfRatio), detent.value), true);
    };
    return () => {
      const to = target();
      if (to === null || !motion.present()) return null;
      const header = slots.header?.(), footer = slots.footer?.(), headerActions = slots.headerActions?.();
      // Without a title, description or header only the actions remain: no title band, no empty heading.
      const customHeader = hasContent(header);
      const desc = !customHeader ? props.description?.trim() : undefined;
      const named = !!props.title || customHeader;
      const titled = named || !!desc, actions = hasContent(headerActions);
      const explicitLabel = props.ariaLabel?.trim();
      const describedBy = [props.ariaDescribedBy, desc ? descId : undefined].filter(Boolean).join(" ") || undefined;
      const steps = list().length > 1;
      // A lone detent's handle closes the sheet, so it only acts while a drag may close it too.
      const pressable = steps || props.closeOnDrag;
      const dragProps = { onPointerdown: (event: PointerEvent) => drag(event, event.currentTarget as HTMLElement), "data-drag": "" };
      return (
        <Teleport to={to}>
          <div ref={overlay} class="kjun-scope kjun-sheet-overlay" data-motion="sheet" data-motion-open={String(motion.active())}
            data-undimmed={dimmed.value ? undefined : ""}
            inert={!layer.active.value} style={{ zIndex: layer.zIndex.value, ...sheetOverlayVars(props) }} {...press}>
            <div ref={panel} class="kjun-sheet" inert={!props.open} data-detent={detent.value === "auto" ? undefined : detent.value}
              style={css({ zIndex: layer.state.zIndex(layer.id, "content") })}>
              {props.closeOnOverlay && dimmed.value && <DismissButton onDismiss={close} />}
              <section ref={(node: unknown) => { dialog.value = node as HTMLElement | null; rootRef(node); }} class="kjun-sheet-dialog" role="dialog" tabindex={-1}
                aria-modal={dimmed.value ? "true" : undefined}
                aria-label={explicitLabel || (named ? undefined : m.value.panel)} aria-labelledby={explicitLabel || !named ? undefined : titleId}
                aria-describedby={describedBy}>
                {props.handle && (pressable
                  ? <button type="button" class="kjun-sheet-handle" aria-label={steps ? m.value.resizeSheet : m.value.close}
                    aria-describedby={steps ? detentId : undefined} onClick={pressHandle} {...dragProps}>
                    <span />{steps && <span id={detentId} class="kjun-sr-only">{m.value.sheetDetent(detent.value)}</span>}
                  </button>
                  : <div class="kjun-sheet-handle" aria-hidden="true" {...dragProps}><span /></div>)}
                {(titled || props.closable || actions) && (
                  <div class="kjun-sheet-header" data-bare={titled ? undefined : ""} data-described={props.title && desc ? "" : undefined} {...dragProps}>
                    {titled && (
                      <div class="kjun-sheet-title" id={customHeader ? titleId : undefined}>
                        {customHeader ? header : [
                          props.title && <h2 id={titleId}>{props.title}</h2>,
                          desc && <p id={descId} class="kjun-sheet-description">{desc}</p>,
                        ]}
                      </div>
                    )}
                    {(actions || props.closable) && (
                      <div class="kjun-sheet-actions" data-closable={props.closable ? "" : undefined}>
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
