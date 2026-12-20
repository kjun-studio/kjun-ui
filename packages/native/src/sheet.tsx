import { useAfterClose } from "../../../shared/package-runtime/use-after-close";
import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { hasContent } from "../../../shared/package-runtime/content-presence";
import { LayerScope, useLayer } from "../../../shared/package-runtime/use-layer";
import { directionalShadow } from "../../../shared/package-runtime/elevation";
import { sheetFrame } from "../../../shared/package-runtime/sheet-geometry";
import { sheetDetentList, sheetDimmed, sheetDragHeight, sheetInitialDetent, sheetNextDetent, sheetRelease, sheetStopHeight, sheetStops,
  type SheetDetent, type SheetStop } from "../../../shared/package-runtime/sheet-detents";
import { sameEdges, scrollEdges, type ScrollEdges } from "../../../shared/package-runtime/scroll-fade";
import { tokens } from "@kjun-ui/tokens";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, PanResponder, Platform, Pressable, ScrollView, View, useWindowDimensions,
  type PanResponderGestureState, type ScrollViewProps, type ViewStyle } from "react-native";
import { LayerBackdrop, screenCover } from "./layer-backdrop";
import { typeStyle } from "./typography";
import { useKeyboardOverlap } from "./keyboard-shown";
import { useNativePresence, motionEmphasized, nativeDriver } from "./motion";
import { KjunButton, KjunIcon } from "./button";
import { layerFooterItems } from "./modal";
import { KText, content } from "./internal";
import { ScopedNativeModal } from "./overlay-host";
import { ScrollFadeEdge } from "./scroll-fade-edge";
import { InPlaceSheetWindow, SheetDragArea, inPlaceRootStyle } from "./sheet-host";
import { useKjunSafeArea, useKjunStyles } from "./provider";

export type KjunSheetDetent = SheetDetent;
export interface KjunSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  /** Short supporting text fixed below the title; automatically linked to aria-describedby on React Native Web. Ignored when header replaces the title area. */
  description?: string;
  /** Replaces the title. */
  header?: ReactNode;
  /** Secondary actions in the title row, before the close button (such as a reset button). */
  headerActions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  /** Heights the sheet rests at: auto (the content's height), half (half the window), full (the height limit). Default ["auto"]. */
  detents?: readonly KjunSheetDetent[];
  /** The detent the sheet opens at each time; the first listed by default. */
  defaultDetent?: KjunSheetDetent;
  /** The detent the app moves the sheet to; a change while open animates there. Drags and the handle still report through onDetentChange. */
  detent?: KjunSheetDetent;
  /** Called when a drag or the handle moves the sheet to another detent. */
  onDetentChange?: (detent: KjunSheetDetent) => void;
  /** The lowest detent that dims the screen behind and makes the sheet modal; below it the screen behind keeps working. Default: always.
   * With dimFrom the sheet is drawn in place over the view it is rendered in instead of a native window: render it at the screen's root. */
  dimFrom?: KjunSheetDetent;
  /** The grab handle above the header (default true). A drag on it or the header moves the sheet; pressing it closes the sheet, or steps through the detents. */
  handle?: boolean;
  /** A close button at the end of the title row (default false: the handle, a drag, the backdrop and the back button close the sheet). */
  closable?: boolean;
  closeOnOverlay?: boolean;
  closeOnEsc?: boolean;
  /** Whether dragging below the lowest detent closes the sheet (default true). */
  closeOnDrag?: boolean;
  /** Whether a drag on the body moves the sheet from the top of its scroll (default true). Turn it off when the body holds its own vertical gesture, such as a wheel or a map. */
  bodyDrag?: boolean;
  noPadding?: boolean;
  /** Replaces the body's scroller with the app's own, such as a FlatList. Spread the props it receives onto the scroller: they
   * carry the body's size and padding, keyboard taps, the scroll position and content size the sheet's gestures and auto
   * height read, and children when there are any. */
  renderScrollView?: (props: ScrollViewProps) => ReactNode;
  onClose?: () => void;
  /** Called once after the close finishes and the layer has left the screen (not when it mounts closed or reopens during the exit). */
  onAfterClose?: () => void;
  ariaLabel?: string;
  /** Id of the element that describes the sheet (React Native Web aria-describedby). */
  ariaDescribedBy?: string;
  /** Keeps clear of KjunProvider's safe area (default true): the content stays above the bottom inset and the sheet below the top one. */
  safeArea?: boolean;
  /** Height limit; by default the sheet stops the top gap short of the top safe area. */
  maxHeight?: number;
  /** Keeps the sheet above the on-screen keyboard (devices only). */
  avoidKeyboard?: boolean;
}
/** Movement before a touch on the body counts as a drag of the sheet. */
const touchSlop = 6;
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
  renderScrollView,
  onClose,
  onAfterClose,
  ariaLabel,
  ariaDescribedBy,
  safeArea = true,
  maxHeight,
  avoidKeyboard = true,
}: KjunSheetProps) {
  const m = useKjunMessages();
  const { colors } = useKjunStyles(), insets = useKjunSafeArea(), window = useWindowDimensions();
  const geometry = tokens.extensions.sheet, compact = window.width <= tokens.responsive.sheet;
  // Phones: the full width. Wider screens: a readable width, centered.
  const panelWidth = compact ? window.width : Math.min(window.width, geometry.maxWidth);
  // Without a title, description or header only the actions remain: no title band, no empty text.
  const customHeader = hasContent(header);
  const desc = !customHeader ? description?.trim() : undefined;
  const named = !!title || customHeader;
  const titled = named || !!desc, hasActions = hasContent(headerActions);
  const list = sheetDetentList(detents);
  const requested = requestedDetent !== undefined && list.includes(requestedDetent) ? requestedDetent : undefined;
  const initial = sheetInitialDetent(list, requested ?? defaultDetent);
  const [detent, setDetent] = useState<SheetDetent>(initial);
  // Every opening starts at the requested or default detent synchronously, so a reopened undimmed sheet never flashes the scrim.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setDetent(initial);
  }
  // The modal root's own height: a resizing Android window shrinks it for the keyboard; elsewhere it equals the window.
  const [rootHeight, setRootHeight] = useState(0);
  const windowHeight = rootHeight || window.height;
  const keyboard = useKeyboardOverlap(open && avoidKeyboard, windowHeight);
  const frame = sheetFrame({ windowHeight, safeAreaTop: safeArea ? insets.top : 0, safeAreaBottom: safeArea ? insets.bottom : 0,
    gap: geometry.topGap, keyboard, maxHeight });
  // What the content needs: the handle and header, the whole body and the footer, measured as they lay out.
  const [parts, setParts] = useState({ top: 0, body: 0, footer: 0, natural: 0 });
  const part = (key: keyof typeof parts, value: number) => setParts(old => Math.abs(old[key] - value) < 0.5 ? old : { ...old, [key]: value });
  const contentHeight = parts.body > 0 ? parts.top + parts.body + parts.footer + frame.paddingBottom : parts.natural;
  const sized = contentHeight > 0;
  const sizes = { content: contentHeight, window: windowHeight - keyboard, full: frame.maxHeight, halfRatio: geometry.halfRatio };
  const stops = sheetStops(list, sizes);
  // Below dimFrom the backdrop stays clear and the screen behind keeps its touches (the sheet is drawn in place).
  const inPlace = dimFrom !== undefined, dimmed = sheetDimmed(detent, dimFrom, sizes);
  const rest = sheetStopHeight(stops, detent);
  // The entrance also waits for the native window (see ScopedNativeModal): a reopened sheet already knows its size.
  const [windowReady, setWindowReady] = useState(!nativeDriver);
  const ready = sized && (inPlace || windowReady);
  const motion = useNativePresence(open, tokens.motion.layerEnter, tokens.motion.layerExit, ready, 0, { enterEasing: motionEmphasized });
  // The backdrop waits with the panel, so a sheet still being measured never shows a dimmed screen alone.
  const backdrop = useNativePresence(open, tokens.motion.backdrop, tokens.motion.backdropExit, ready, 0, { fade: tokens.motion.backdropExit });
  const close = () => {
    if (!open) return;
    onOpenChange(false);
    onClose?.();
  };
  const settle = (next: SheetDetent) => {
    setDetent(next);
    if (next !== latest.current.detent) onDetentChange?.(next);
  };
  // Below dimFrom Escape (Native Web) closes the sheet only while focus is in it: the screen behind may be using the key.
  const panelNode = useRef<unknown>(null);
  const focused = () => {
    const node = panelNode.current as { contains?: (other: unknown) => boolean } | null;
    return Platform.OS !== "web" || typeof document === "undefined" || !!node?.contains?.(document.activeElement);
  };
  const layer = useLayer(open, motion.present, "window", () => { if (closeOnEsc && (latest.current.dimmed || focused())) close(); });
  // The panel's height follows drags and detent changes (layout, so the JS driver); below the lowest stop it sinks instead
  // (a transform, on the native driver), and the backdrop thins with it.
  const height = useRef(new Animated.Value(0)).current, sink = useRef(new Animated.Value(0)).current;
  const shown = useRef(0), moving = useRef(false), scrollY = useRef(0), dragStart = useRef(0), bodyDragging = useRef(false);
  const bodySize = useRef({ view: 0, content: 0 });
  const [fadeEdges, setFadeEdges] = useState<ScrollEdges>({ start: false, end: false });
  const syncFade = useCallback(() => {
    const next = scrollEdges({ scrollLeft: 0, scrollTop: scrollY.current, clientWidth: 0, clientHeight: bodySize.current.view,
      scrollWidth: 0, scrollHeight: bodySize.current.content }, "vertical");
    setFadeEdges(old => sameEdges(old, next) ? old : next);
  }, []);
  // React Native Web scrolls the body natively under a captured drag. The browser decides on the first move, before the
  // responder grants, so the same test that captures the drag also holds the body still.
  const bodyHold = useRef<(() => void) | null>(null);
  const bodyArea = useCallback((view: View | null) => {
    bodyHold.current?.();
    bodyHold.current = null;
    const node = view as unknown as HTMLElement | null;
    if (Platform.OS !== "web" || !node?.addEventListener) return;
    let x = 0, y = 0;
    const start = (event: TouchEvent) => { x = event.touches[0]?.clientX ?? 0; y = event.touches[0]?.clientY ?? 0; };
    const hold = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!event.cancelable || !touch) return;
      if (bodyDragging.current || latest.current.capture(touch.clientX - x, touch.clientY - y)) event.preventDefault();
    };
    node.addEventListener("touchstart", start, { passive: true, capture: true });
    node.addEventListener("touchmove", hold, { passive: false, capture: true });
    bodyHold.current = () => { node.removeEventListener("touchstart", start, { capture: true }); node.removeEventListener("touchmove", hold, { capture: true }); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Devices drop a value's listeners when its view unmounts: listen again for every opening, or a reopened sheet drags from an old height.
  useEffect(() => { const id = height.addListener(({ value }) => { shown.current = value; }); return () => height.removeListener(id); }, [height, motion.present]);
  const [dragging, setDragging] = useState(false);
  useEffect(() => { if (!moving.current) height.setValue(rest); }, [rest, height]);
  useEffect(() => { if (open) { sink.setValue(0); scrollY.current = 0; syncFade(); } }, [open, sink, syncFade]);
  // Whether a move on the body by (dx, dy) becomes a drag of the sheet: down from the top of its scroll, or up while a
  // higher stop remains.
  const capture = (dx: number, dy: number) => {
    const now = latest.current;
    if (!now.enabled || !now.bodyDrag || Math.abs(dy) <= Math.abs(dx) || Math.abs(dy) < touchSlop) return false;
    return dy > 0 ? scrollY.current <= 0 : now.stops.some(stop => stop.height > shown.current + 1);
  };
  const latest = useRef({ open, stops, rest, detent, dimmed, close, settle, enabled: false, closeOnDrag, bodyDrag, capture });
  latest.current = { open, stops, rest, detent, dimmed, close, settle, enabled: open && layer.active, closeOnDrag, bodyDrag, capture };
  const animateTo = (target: number, done?: () => void) => {
    moving.current = true;
    Animated.parallel([
      Animated.timing(height, { toValue: target, duration: tokens.motion.layerEnter, easing: motionEmphasized, useNativeDriver: false }),
      Animated.timing(sink, { toValue: 0, duration: tokens.motion.layerEnter, easing: motionEmphasized, useNativeDriver: nativeDriver }),
    ]).start(() => { moving.current = false; done?.(); });
  };
  const pan = useMemo(() => {
    const visible = (g: PanResponderGestureState, current: readonly SheetStop[]) =>
      sheetDragHeight(dragStart.current, g.dy, Math.max(current[current.length - 1]?.height ?? 0, dragStart.current));
    const handlers = {
      onPanResponderGrant: () => {
        height.stopAnimation(); sink.stopAnimation();
        moving.current = true;
        dragStart.current = shown.current;
        setDragging(true);
      },
      onPanResponderMove: (_event: unknown, g: PanResponderGestureState) => {
        const current = latest.current.stops, lowest = current[0]?.height ?? 0, next = visible(g, current);
        height.setValue(Math.max(next, lowest));
        sink.setValue(Math.max(0, lowest - next));
      },
      onPanResponderRelease: (_event: unknown, g: PanResponderGestureState) => {
        setDragging(false);
        const current = latest.current.stops;
        const result = sheetRelease({ stops: current, height: visible(g, current), velocity: g.vy, distance: geometry.dismissDistance,
          dismissible: latest.current.closeOnDrag });
        // Closing keeps the dropped position: the exit continues from there. If the app keeps the sheet open, it returns to rest.
        if (result === "dismiss") {
          moving.current = false;
          latest.current.close();
          requestAnimationFrame(() => requestAnimationFrame(() => { if (latest.current.open) animateTo(latest.current.rest); }));
          return;
        }
        animateTo(sheetStopHeight(current, result));
        latest.current.settle(result);
      },
      onPanResponderTerminate: () => { setDragging(false); animateTo(dragStart.current); },
      onPanResponderTerminationRequest: () => false,
    };
    const bodyHandlers = {
      ...handlers,
      onPanResponderGrant: () => { bodyDragging.current = true; handlers.onPanResponderGrant(); },
      onPanResponderRelease: (event: unknown, g: PanResponderGestureState) => { bodyDragging.current = false; handlers.onPanResponderRelease(event, g); },
      onPanResponderTerminate: () => { bodyDragging.current = false; handlers.onPanResponderTerminate(); },
    };
    const vertical = (g: PanResponderGestureState) => Math.abs(g.dy) > Math.abs(g.dx);
    return {
      // The handle and header: any vertical drag.
      top: PanResponder.create({ ...handlers,
        onMoveShouldSetPanResponder: (_event, g) => latest.current.enabled && vertical(g) && Math.abs(g.dy) > 2 }),
      // The body: from the top of its scroll a drag down moves the sheet, and a drag up grows it while a higher stop remains.
      body: PanResponder.create({ ...bodyHandlers,
        onMoveShouldSetPanResponderCapture: (_event, g) => latest.current.capture(g.dx, g.dy) }),
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const opened = useRef(open);
  useEffect(() => {
    const justOpened = open && !opened.current;
    opened.current = open;
    if (!open || justOpened || !requested || requested === latest.current.detent) return;
    animateTo(sheetStopHeight(latest.current.stops, requested));
    setDetent(requested);
  }, [open, requested]); // eslint-disable-line react-hooks/exhaustive-deps
  // A footer that goes away lays out no more: drop its height from what the content needs.
  const hasFooter = hasContent(footer);
  useEffect(() => { if (!hasFooter) part("footer", 0); }, [hasFooter]); // eslint-disable-line react-hooks/exhaustive-deps
  // The backdrop fades in and out as the sheet crosses dimFrom; on a fresh opening it snaps straight to the opening state.
  const dimLevel = useRef(new Animated.Value(dimmed ? 1 : 0)).current;
  const dimOpened = useRef(open);
  useEffect(() => {
    const justOpened = open && !dimOpened.current;
    dimOpened.current = open;
    if (justOpened) { dimLevel.setValue(dimmed ? 1 : 0); return; }
    Animated.timing(dimLevel, { toValue: dimmed ? 1 : 0, duration: dimmed ? tokens.motion.backdrop : tokens.motion.backdropExit,
      useNativeDriver: nativeDriver }).start();
  }, [open, dimmed, dimLevel]);
  const titleId = "kjun-" + useId(), descId = titleId + "-desc";
  const explicitLabel = ariaLabel?.trim();
  const describedBy = [ariaDescribedBy, desc ? descId : undefined].filter(Boolean).join(" ") || undefined;
  // A header without a title has no text to read out: Native Web names the sheet by that area, as the web packages do.
  // Devices fall back to the default name (the docs ask for ariaLabel there).
  const labelledByTitle = Platform.OS === "web" && !explicitLabel && !title && customHeader;
  const steps = list.length > 1;
  // A lone detent's handle closes the sheet, so it only acts while a drag may close it too.
  const pressable = steps || closeOnDrag;
  const pressHandle = () => {
    if (!steps) { close(); return; }
    const next = sheetNextDetent(stops, detent);
    animateTo(sheetStopHeight(stops, next));
    settle(next);
  };
  // A mouse drag on Native Web would select the title, and React Native Web ends the gesture when a selection starts.
  const dragSurface = Platform.OS === "web" ? ({ userSelect: "none" } as ViewStyle) : null;
  const lowest = stops[0]?.height ?? 0;
  const dragFade = sink.interpolate({ inputRange: [0, Math.max(lowest, 1)], outputRange: [1, 0], extrapolate: "clamp" });
  // iOS keeps dismissing the native window after visible turns false; report once it is gone so the next sheet can open.
  const iosDismiss = Platform.OS === "ios" && !inPlace;
  useAfterClose(motion.present, onAfterClose, !iosDismiss);
  // A device's scroller takes a drag away from the sheet once it starts. While a drag on the body would move the sheet to a
  // higher stop, the scroller stays off and the body holds the touch; at the highest stop the scroller has the touch to itself.
  const bodyMoves = Platform.OS !== "web" && open && layer.active && bodyDrag && !fadeEdges.start && stops.some(stop => stop.height > rest + 1);
  // What the body's scroller gets, whether it is the sheet's own ScrollView or the app's (renderScrollView).
  const scroller: ScrollViewProps = {
    keyboardShouldPersistTaps: "handled",
    style: { flexGrow: sized ? 1 : 0, flexShrink: 1 },
    // A drag past the top moves the sheet, so the body does not bounce there.
    bounces: false,
    overScrollMode: "never",
    scrollEventThrottle: 16,
    ...(bodyMoves ? { scrollEnabled: false } : {}),
    onScroll: event => { scrollY.current = event.nativeEvent.contentOffset.y; syncFade(); },
    onContentSizeChange: (_width, contentSize) => { bodySize.current.content = contentSize; part("body", contentSize); syncFade(); },
    // No dividers, as on the web: the header's and the body's own padding space them.
    contentContainerStyle: noPadding ? { padding: 0 } : { padding: geometry.bodyPadding,
      ...(titled ? { paddingTop: 0 } : closable || hasActions ? { paddingTop: geometry.bareBodyPaddingTop } : {}) },
    ...(hasContent(children) ? { children: content(children) } : {}),
  };
  const handleBar = <View style={{ width: geometry.handleWidth, height: geometry.handleHeight, borderRadius: geometry.handleRadius,
    backgroundColor: dragging ? colors.textTertiary : colors.borderStrong }} />;
  const handleStyle: ViewStyle = { alignItems: "center", minHeight: geometry.handlePress, paddingTop: geometry.handleSpace };
  const requestClose = () => { if (closeOnEsc) close(); };
  const sheetView = (
    <View onLayout={event => setRootHeight(event.nativeEvent.layout.height)}
      style={inPlace ? inPlaceRootStyle : { flex: 1, justifyContent: "flex-end", alignItems: "center" }}>
      <Animated.View style={{ pointerEvents: open && dimmed ? "auto" : "none", ...screenCover(),
        opacity: Animated.multiply(Animated.multiply(backdrop.opacity, dragFade), dimLevel) }}>
        {/* RN Web does not pass the wrapper's pointerEvents down: the backdrop itself must let presses through. */}
        <LayerBackdrop onPress={() => { if (closeOnOverlay) close(); }}
          style={{ position: "absolute", inset: 0, backgroundColor: colors.overlay, pointerEvents: open && dimmed ? "auto" : "none" }} />
      </Animated.View>
      <Animated.View
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? "auto" : "no-hide-descendants"}
        {...(!open ? { inert: true } : {})}
        ref={node => { panelNode.current = node; const entry = layer.state.entries.get(layer.id); if (entry && node && typeof node === "object" && "focus" in node) entry.root = node; }}
        accessibilityViewIsModal={dimmed}
        accessibilityLabel={labelledByTitle ? undefined : explicitLabel || title || m.panel}
        onAccessibilityEscape={closeOnEsc ? close : undefined}
        {...(Platform.OS === "web"
          ? { role: "dialog", ...(dimmed ? { "aria-modal": true } : {}), ...(labelledByTitle ? { "aria-labelledby": titleId } : {}),
            ...(describedBy ? { "aria-describedby": describedBy } : {}) }
          : {})}
        style={{ pointerEvents: open ? "auto" : "none",
          opacity: ready ? 1 : 0,
          transform: [{ translateY: Animated.add(motion.progress.interpolate({ inputRange: [0, 1], outputRange: [rest || windowHeight, 0] }), sink) }],
          width: panelWidth,
          marginBottom: frame.lift,
          borderTopLeftRadius: geometry.radius,
          borderTopRightRadius: geometry.radius,
          boxShadow: directionalShadow(tokens.extensions.sheet.elevation, "bottom").map(({ colorRole, ...layer }) => ({ ...layer, color: colors[colorRole] })),
          backgroundColor: colors.surface,
        }}
      >
        <Animated.View
          onLayout={event => { if (!sized || parts.body === 0) part("natural", event.nativeEvent.layout.height); }}
          style={{ height: sized ? height : undefined, maxHeight: frame.maxHeight, paddingBottom: frame.paddingBottom, overflow: "hidden" }}
        >
          <SheetDragArea hold pan={pan.top.panHandlers} onLayout={event => part("top", event.nativeEvent.layout.height)} style={dragSurface}>
            {handle && (pressable
              ? <Pressable accessibilityRole="button" accessibilityLabel={steps ? m.resizeSheet : m.close}
                // Devices read the current height as the button's value; React Native Web drops it, so the web describes it as the web packages do.
                accessibilityValue={steps ? { text: m.sheetDetent(detent) } : undefined}
                {...(steps && Platform.OS === "web" ? { "aria-describedby": titleId + "-detent" } : {})}
                onPress={pressHandle} style={handleStyle}>
                {handleBar}
                {steps && Platform.OS === "web" && <KText nativeID={titleId + "-detent"} style={{ display: "none" }}>{m.sheetDetent(detent)}</KText>}
              </Pressable>
              : <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={handleStyle}>{handleBar}</View>)}
            {(titled || closable || hasActions) && (
              <View style={{
                flexDirection: "row",
                alignItems: title && desc ? "flex-start" : "center",
                justifyContent: titled ? "space-between" : "flex-end",
                paddingTop: handle ? geometry.handleSpace : geometry.paddingY,
                paddingBottom: titled ? geometry.paddingY : 0,
                paddingHorizontal: geometry.paddingX,
              }}>
                {titled && (
                  <View nativeID={customHeader ? titleId : undefined} style={{ flex: 1, paddingRight: geometry.titleActionGap }}>
                    {customHeader ? content(header) : (
                      <>
                        {!!title && <KText accessibilityRole="header" style={typeStyle("sectionTitle")}>{title}</KText>}
                        {!!desc && (
                          <KText nativeID={descId} style={[typeStyle("caption"), { color: colors.textSecondary, marginTop: title ? geometry.descriptionGap : 0 }]}>
                            {desc}
                          </KText>
                        )}
                      </>
                    )}
                  </View>
                )}
                {(hasActions || closable) && (
                  // When closable is on, the close glyph sits on the content edge; with a description, actions align with the first title line.
                  <View style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: geometry.headerActionGap,
                    marginTop: title && desc ? ((typeStyle("sectionTitle").lineHeight ?? 24) - geometry.closeSize) / 2 : 0,
                    marginRight: closable ? (geometry.closeIconSize - geometry.closeSize) / 2 : 0,
                  }}>
                    {hasActions && content(headerActions)}
                    {closable && (
                      <KjunButton size="sm" variant="ghost" ariaLabel={m.close} onPress={close}
                        style={{ borderRadius: geometry.closeRadius, width: geometry.closeSize, height: geometry.closeSize, minWidth: 0, paddingHorizontal: 0, paddingVertical: 0 }}
                      ><KjunIcon name="x" size={geometry.closeIconSize} /></KjunButton>
                    )}
                  </View>
                )}
              </View>
            )}
          </SheetDragArea>
          <SheetDragArea hold={bodyMoves} areaRef={bodyArea} pan={pan.body.panHandlers}
            onLayout={event => { bodySize.current.view = event.nativeEvent.layout.height; syncFade(); }}
            style={{ position: "relative", flexGrow: sized ? 1 : 0, flexShrink: 1, minHeight: 0 }}>
            {renderScrollView ? renderScrollView(scroller) : <ScrollView {...scroller} />}
            {fadeEdges.start && <ScrollFadeEdge edge="start" horizontal={false} color={colors.surface} />}
            {fadeEdges.end && <ScrollFadeEdge edge="end" horizontal={false} color={colors.surface} />}
          </SheetDragArea>
          {hasContent(footer) && (
            <View onLayout={event => part("footer", event.nativeEvent.layout.height)} style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "flex-end",
              gap: geometry.footerGap,
              // The body's bottom padding is the gap above the footer, as on the web.
              paddingTop: noPadding ? geometry.paddingY : 0,
              paddingBottom: geometry.paddingY,
              paddingHorizontal: geometry.paddingX,
            }}>
              {layerFooterItems(footer, compact)}
            </View>
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
  return (
    <LayerScope.Provider value={layer.id}>
    {inPlace
      ? <InPlaceSheetWindow visible={motion.present} active={open && layer.active} closeOnEsc={closeOnEsc} zIndex={layer.zIndex} onRequestClose={requestClose}>{sheetView}</InPlaceSheetWindow>
      : <ScopedNativeModal
        onWindowReady={setWindowReady}
        visible={motion.present}
        onDismiss={iosDismiss ? () => { if (!open) onAfterClose?.(); } : undefined}
        transparent
        onRequestClose={requestClose}
        animationType="none"
        // Like KjunModal: the window starts at the screen top, so keyboard overlap and safeAreaTop measure from y=0.
        statusBarTranslucent
      >{sheetView}</ScopedNativeModal>}
    </LayerScope.Provider>
  );
}
