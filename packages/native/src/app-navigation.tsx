import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { hasContent } from "../../../shared/package-runtime/content-presence";
import { destinationBadge, navigationBadge, navigationLabel, type NavigationBadge, type NavigationBadgeTone } from "../../../shared/package-runtime/navigation-badge";
import { shadowLayers } from "../../../shared/package-runtime/elevation";
import { bottomNavigationLayout, navigationIconFilled, revealDelta, type NavigationIconStyle } from "../../../shared/package-runtime/bottom-navigation";
import { isPlainNavigationClick } from "../../../shared/package-runtime/side-navigation";
import { useKeyboardShown } from "./keyboard-shown";
export type { NavigationIconStyle };
import { typeStyle } from "./typography";
import { tokens } from "@kjun-ui/tokens";
import { Children, Fragment, isValidElement, useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollView, View, Platform, type ColorValue, type TextStyle, type ViewStyle, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";
import { AccessiblePressable as Pressable } from "./a11y";
import { IconBase, KjunIcon } from "./button";
import { KText, content } from "./internal";
import { useKjunBottomBar, useKjunSafeArea, useKjunStyles } from "./provider";
import { TopNavigationContext } from "./top-navigation-context";
import { BottomActionBarContext } from "./bottom-action-bar-context";
import { ActionShapeContext, ActionSizeContext } from "../../../shared/package-runtime/action-size";
export interface KjunTopNavigationProps { title: string; description?: string; leading?: ReactNode; actions?: ReactNode;
  /** Keeps clear of the screen's safe area from KjunProvider (default true); false where the app already reserved it. */
  safeArea?: boolean;
  /** Paints the surface background (default true); false lets the page background show through, so the bar does not read as a separate band. */
  surface?: boolean }
export function KjunTopNavigation({ title, description, leading, actions, safeArea = true, surface = true }: KjunTopNavigationProps) {
  const { colors } = useKjunStyles(), insets = useKjunSafeArea();
  const geometry = tokens.extensions.topNavigation;
  const titleInset = Math.max(0, (geometry.controlSize - tokens.typography.sectionTitle.lineHeightPx) / 2);
  const wrapping = Platform.OS === "web" ? { wordBreak: "keep-all", overflowWrap: "anywhere" } as TextStyle : {};
  // Icon-only controls at either end align their glyph, not their 44px target, with the content gutter (like Web).
  // A square control-sized box is the icon-only case; text buttons keep their own padding.
  const edgeInset = (geometry.controlSize - geometry.iconSize) / 2;
  const [iconEdges, setIconEdges] = useState({ leading: false, trailing: false });
  // Text actions stop short of the title's minimum width (calc() on Web); icon actions never shrink.
  const [rowWidth, setRowWidth] = useState(0);
  const square = (key: "leading" | "trailing") => (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    const next = Math.abs(width - height) < 1 && Math.abs(height - geometry.controlSize) < 1;
    setIconEdges(current => current[key] === next ? current : { ...current, [key]: next });
  };
  // Fragments are unwrapped so only the actual last control is measured and wrapped.
  const flatten = (node: ReactNode): ReactNode[] => Children.toArray(node).flatMap(child =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? flatten(child.props.children) : [child]);
  const actionList = flatten(actions);
  return <TopNavigationContext.Provider value={geometry}>
    <View style={{ flexShrink: 0, paddingTop: safeArea ? insets.top : 0, backgroundColor: surface ? colors.surface : "transparent" }}>
      <View onLayout={event => setRowWidth(event.nativeEvent.layout.width)} style={{ minHeight: geometry.minimumHeight, flexDirection: "row", flexWrap: "nowrap", alignItems: "flex-start", gap: geometry.gap, paddingVertical: geometry.paddingY, paddingHorizontal: geometry.paddingX }}>
        {hasContent(leading) && <TopNavigationContext.Provider value={{ ...geometry, slot: 'leading' }}><View onLayout={square("leading")} style={{ minHeight: geometry.controlSize, minWidth: 0, maxWidth: '40%', flexShrink: 1, justifyContent: "center", marginLeft: iconEdges.leading ? -edgeInset : 0 }}>{content(leading)}</View></TopNavigationContext.Provider>}
        <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, paddingVertical: titleInset }}>
          <KText accessibilityRole="header" numberOfLines={1} ellipsizeMode="tail" style={{ ...typeStyle('sectionTitle'), fontWeight: typeStyle('control').fontWeight }}>{title}</KText>
          {!!description && <KText numberOfLines={1} ellipsizeMode="tail" style={{ ...wrapping, marginTop: geometry.descriptionGap, color: colors.textSecondary, ...typeStyle('caption') }}>{description}</KText>}
        </View>
        {hasContent(actions) && <TopNavigationContext.Provider value={{ ...geometry, slot: 'actions' }}><View style={{ minHeight: geometry.controlSize, maxWidth: rowWidth ? Math.max(0, rowWidth - 2 * geometry.paddingX - geometry.titleMinimumWidth) : undefined, marginLeft: 'auto', flexShrink: 0, flexDirection: "row", flexWrap: "nowrap", alignItems: "center", justifyContent: "flex-end", gap: geometry.actionsGap }}>
          {actionList.map((action, index) => index < actionList.length - 1 ? content(action)
            : <View key="trailing" onLayout={square("trailing")} style={{ flexShrink: 1, minWidth: 0, maxWidth: "100%", marginRight: iconEdges.trailing ? -edgeInset : 0 }}>{content(action)}</View>)}
        </View></TopNavigationContext.Provider>}
      </View>
    </View>
  </TopNavigationContext.Provider>;
}
export interface NavigationDestination { key: string; label: string; href?: string; icon?: string;
  /** A count or short text; true draws a dot. Numbers over 99 show 99+, and the accessible name keeps the value. 0 and "" draw nothing. */
  badge?: NavigationBadge;
  /** "neutral" draws the badge as a quiet grey count (a cart's items); keep "alert" (the default) for what needs attention. */
  badgeTone?: NavigationBadgeTone; disabled?: boolean }
// The ring that cuts a badge out of the icon is a border here (a box-shadow outside the box on Web), so the box grows by it.
// On an icon it sits on the icon's top end corner; beside a text label it follows the text in the row, taking room.
// Without a ring (the end of a side navigation row, where nothing is overlapped) it is the bare badge with no offset.
// "neutral" is a quiet grey pill (or a grey dot), as on Web.
export function NavigationBadgeMark({ badge, ring, iconSize, tone }: { badge: NavigationDestination["badge"]; ring?: ColorValue; iconSize?: number; tone?: NavigationBadgeTone }) {
  const { colors } = useKjunStyles();
  const geometry = tokens.extensions.navigationBadge;
  const width = ring === undefined ? 0 : tokens.border.controlWidth;
  const mark = navigationBadge(badge);
  if (!mark) return null;
  const size = mark.dot ? geometry.dotSize : geometry.minimumSize;
  return <View aria-hidden={true} style={{ pointerEvents: "none",
    ...(iconSize !== undefined ? {
      position: "absolute" as const, top: (mark.dot ? 0 : -geometry.offset) - width,
      // Counts and dots overlap only the icon's outer edge, clear of most of the glyph.
      start: iconSize - (mark.dot ? geometry.dotOverlap : geometry.overlap) - width,
    } : { marginStart: ring === undefined ? 0 : geometry.offset - width, alignSelf: mark.dot ? "flex-start" as const : "center" as const }),
    minWidth: size + 2 * width, minHeight: size + 2 * width,
    paddingHorizontal: mark.dot ? 0 : geometry.paddingX, borderRadius: geometry.radius,
    borderWidth: width, borderColor: ring, alignItems: "center", justifyContent: "center",
    backgroundColor: tone !== "neutral" ? colors.danger : mark.dot ? colors.textTertiary : colors.tertiary,
  }}>{!mark.dot && <KText style={{ ...typeStyle('caption'), fontWeight: typeStyle('control').fontWeight, fontVariant: ["tabular-nums"], color: tone === "neutral" ? colors.textSecondary : colors.onDanger }}>{mark.text}</KText>}</View>;
}
type PressState = { pressed: boolean; hovered?: boolean };
type Navigate = (key: string, event: GestureResponderEvent) => void;
/** Pressing a destination navigates, and pressing the current one again also reports a reselect. */
const pressDestination = (item: NavigationDestination, selected: boolean, onNavigate?: Navigate, onReselect?: Navigate) => (event: GestureResponderEvent) => {
  // On Native Web a modified click on a link opens a new tab, which the browser handles; only a plain press is the app's.
  if (Platform.OS === "web" && item.href && !isPlainNavigationClick(event.nativeEvent as never)) return;
  onNavigate?.(item.key, event);
  if (selected) onReselect?.(item.key, event);
};
/** Native Web's sticky bottom bar (like Web's data-sticky rule); nothing elsewhere. */
const stickyBar = (sticky: boolean) => sticky && Platform.OS === "web"
  ? ({ position: "sticky", bottom: 0, zIndex: tokens.layers.page.navigation, marginTop: "auto" } as unknown as ViewStyle) : {};
export interface KjunBottomNavigationProps { items: NavigationDestination[]; value: string; ariaLabel?: string;
  /** Keeps clear of the screen's safe area from KjunProvider (default true); false where the app already reserved it. */
  safeArea?: boolean;
  /** Whether the on-screen keyboard is up. Leave it out to follow the device's keyboard events (iOS, Android); Native Web has none, so pass it there. */
  keyboardVisible?: boolean; hideOnKeyboard?: boolean; onNavigate?: Navigate;
  /** The current destination was pressed again, e.g. to scroll its page back to the top. */
  onReselect?: Navigate;
  /** Paints the surface (default true): a square bar with a hairline shadow along its top edge; false lets the page background show through, so the bar does not read as a separate band. */
  surface?: boolean;
  /** "auto" (default) draws outline icons and fills the selected one; "filled" or "outline" keeps one style for every destination, the selection then carried by colour (and stroke weight). */
  iconStyle?: NavigationIconStyle;
  /** Shows each label under its icon (default true); false draws icons alone on a lower bar, each label staying the destination's accessible name. Destinations without icons always show their labels. */
  showLabels?: boolean;
  /** Native Web: pins the bar to the viewport's bottom edge while the page scrolls, keeping its own room at the end of the page flow (default false), as on Web. iOS and Android have no sticky view; there the bar already sits in the layout after the app's ScrollView, so the content is never under it. */
  sticky?: boolean }
export function KjunBottomNavigation({ items, value, ariaLabel, safeArea = true, keyboardVisible: keyboardGiven, hideOnKeyboard = true, onNavigate, onReselect, surface = true, iconStyle = "auto", showLabels = true, sticky = false }: KjunBottomNavigationProps) {
  const m = useKjunMessages();
  ariaLabel ??= m.mainNavigation;
  const { colors } = useKjunStyles(), insets = useKjunSafeArea();
  const geometry = tokens.extensions.bottomNavigation;
  const layout = bottomNavigationLayout(items, showLabels);
  const keyboardVisible = useKeyboardShown(keyboardGiven, hideOnKeyboard);
  const reportHeight = useKjunBottomBar(!(keyboardVisible && hideOnKeyboard));
  if (keyboardVisible && hideOnKeyboard) return null;
  // Like Web: a square bar with a hairline shadow along its top edge, apart from the content above it.
  return <View role="navigation" accessibilityLabel={ariaLabel} onLayout={reportHeight} style={{ flexShrink: 0, flexDirection: "row", justifyContent: "center", backgroundColor: surface ? colors.surface : "transparent", paddingBottom: (safeArea ? insets.bottom : 0),
    ...(surface ? { boxShadow: shadowLayers(geometry.elevation, colors) } : {}), ...stickyBar(sticky) }}>
    {items.map(item => <BottomDestination key={item.key} item={item} selected={item.key === value} parts={layout.parts(item)} iconOnly={layout.iconOnly} hasIcons={layout.hasIcons}
      iconStyle={iconStyle} surface={surface} onNavigate={onNavigate} onReselect={onReselect} />)}
  </View>;
}
/** One destination of the bottom bar: its press shape, icon, badge and label. */
function BottomDestination({ item, selected, parts, iconOnly, hasIcons, iconStyle, surface, onNavigate, onReselect }: {
  item: NavigationDestination; selected: boolean; parts: { showLabel: boolean; iconBox: boolean; badgeOnIcon: boolean };
  iconOnly: boolean; hasIcons: boolean; iconStyle: NavigationIconStyle; surface: boolean; onNavigate?: Navigate; onReselect?: Navigate;
}) {
  const m = useKjunMessages(), { colors } = useKjunStyles();
  const geometry = tokens.extensions.bottomNavigation;
  // Unselected destinations step back to the tertiary text role; disabled ones keep it at the disabled opacity, as on Web.
  const ink = selected && !item.disabled ? colors.brand : colors.navigationInactive;
  // Hover, press and keyboard focus share one shape: a rounded rectangle inset from the destination's edges.
  const press = ({ pressed, hovered }: PressState) => !item.disabled && (pressed || hovered) ? (pressed ? colors.active : colors.hover) : "transparent";
  // The badge ring follows the fill under it (hover or press), else the bar's surface, or the page background without one.
  const badge = (state: PressState, iconSize?: number) => {
    const fill = press(state);
    return <NavigationBadgeMark badge={destinationBadge(item.badge)} tone={item.badgeTone} ring={fill === "transparent" ? (surface ? colors.surface : colors.background) : fill} iconSize={iconSize} />;
  };
  return <Pressable focusRingInset={geometry.pressInset} focusRingRadius={geometry.pressRadius}
    {...(Platform.OS === "web" ? { href: item.disabled ? undefined : item.href, "aria-current": selected ? "page" : undefined } : {})}
    accessibilityRole={Platform.OS === "web" && item.href ? "link" : "button"}
    accessibilityLabel={navigationLabel(item.label, destinationBadge(item.badge), m.newContent, m.newCount)}
    accessibilityState={{ selected, disabled: !!item.disabled }} disabled={item.disabled}
    onPress={pressDestination(item, selected, onNavigate, onReselect)}
    style={{ flex: 1, minWidth: 0, maxWidth: geometry.itemMaximumWidth, minHeight: iconOnly ? geometry.iconOnlyMinimumHeight : geometry.minimumHeight, alignItems: "center",
      justifyContent: hasIcons && !iconOnly ? "flex-start" : "center", gap: geometry.itemGap,
      paddingHorizontal: geometry.itemPaddingX, paddingVertical: geometry.itemPaddingY, opacity: item.disabled ? tokens.states.opacity.disabled : 1 }}>
    {(state: PressState) => <>
      <View style={{ pointerEvents: "none", position: "absolute", top: geometry.pressInset, bottom: geometry.pressInset, left: geometry.pressInset, right: geometry.pressInset, borderRadius: geometry.pressRadius, backgroundColor: press(state) }} />
      {parts.iconBox && <View style={{ width: geometry.iconSize, height: geometry.iconSize, flexShrink: 0 }}>
        {/* Outline glyphs draw a thinner stroke at this size; when every icon stays an outline, the selected one takes the full stroke. */}
        {!!item.icon && <IconBase name={item.icon} filled={navigationIconFilled(iconStyle, selected)} size={geometry.iconSize} color={ink}
          strokeWidth={iconStyle === "outline" && selected ? geometry.selectedIconStrokeWidth : geometry.iconStrokeWidth} />}{badge(state, geometry.iconSize)}
      </View>}
      {parts.showLabel && <View style={{ maxWidth: "100%", flexDirection: "row", alignItems: "center" }}>
        {/* Under an icon the label keeps to one line; a text-only bar wraps. */}
        <KText numberOfLines={hasIcons ? 1 : undefined} ellipsizeMode="tail" style={{ ...typeStyle('caption'), flexShrink: 1, textAlign: "center", fontWeight: selected ? typeStyle('control').fontWeight : typeStyle('label').fontWeight, color: ink }}>{item.label}</KText>{parts.badgeOnIcon ? null : badge(state)}
      </View>}
    </>}
  </Pressable>;
}
export interface KjunFloatingNavigationProps { items: NavigationDestination[]; value: string; ariaLabel?: string;
  /** Keeps clear of the screen's safe area from KjunProvider (default true); false where the app already reserved it. */
  safeArea?: boolean;
  /** Whether the on-screen keyboard is up. Leave it out to follow the device's keyboard events (iOS, Android); Native Web has none, so pass it there. */
  keyboardVisible?: boolean; hideOnKeyboard?: boolean; onNavigate?: Navigate;
  /** The current destination was pressed again, e.g. to scroll its page back to the top. */
  onReselect?: Navigate;
  /** Native Web: pins the bar to the viewport's bottom edge while the page scrolls, keeping its own room at the end of the page flow (default false), as on Web. iOS and Android have no sticky view; there the bar already sits in the layout after the app's ScrollView, so the content is never under it. */
  sticky?: boolean }
/** A capsule detached from the screen edge. Destinations with an icon show only the icon; the label stays their accessible name. */
export function KjunFloatingNavigation({ items, value, ariaLabel, safeArea = true, keyboardVisible: keyboardGiven, hideOnKeyboard = true, onNavigate, onReselect, sticky = false }: KjunFloatingNavigationProps) {
  const m = useKjunMessages();
  ariaLabel ??= m.mainNavigation;
  const { colors } = useKjunStyles(), insets = useKjunSafeArea();
  const geometry = tokens.extensions.floatingNavigation;
  const border = tokens.border.defaultWidth;
  const keyboardVisible = useKeyboardShown(keyboardGiven, hideOnKeyboard);
  // Reports the capsule with its offset, so KjunFab sits above it.
  const reportHeight = useKjunBottomBar(!(keyboardVisible && hideOnKeyboard));
  // More destinations than fit scroll inside the capsule; the current one is brought into view.
  const scroller = useRef<ScrollView>(null), view = useRef({ x: 0, width: 0 }), spots = useRef(new Map<string, { x: number; width: number }>());
  const reveal = () => {
    const spot = spots.current.get(value), { x, width } = view.current;
    if (!spot || !width) return;
    const inset = geometry.padding - border, delta = revealDelta(spot.x, spot.x + spot.width, x + inset, x + width - inset);
    if (delta) scroller.current?.scrollTo({ x: Math.max(0, x + delta), animated: false });
  };
  useEffect(reveal, [value]);
  if (keyboardVisible && hideOnKeyboard) return null;
  // The capsule keeps the edge offset on both sides, as on Web; destinations that do not fit scroll inside it.
  // The outline is a border inside the box (a ring outside it on Web), so the padding gives it back.
  return <View onLayout={reportHeight} style={{ flexShrink: 0, alignSelf: "stretch", alignItems: "center", paddingHorizontal: geometry.offset, ...stickyBar(sticky) }}>
    <View role="navigation" accessibilityLabel={ariaLabel} style={{
      maxWidth: "100%", marginBottom: geometry.offset + (safeArea ? insets.bottom : 0), borderRadius: geometry.radius, borderWidth: border, borderColor: colors.border,
      backgroundColor: colors.surface, boxShadow: shadowLayers(geometry.elevation, colors),
    }}>
      <ScrollView ref={scroller} horizontal showsHorizontalScrollIndicator={false} scrollEventThrottle={16}
        onScroll={event => { view.current.x = event.nativeEvent.contentOffset.x; }}
        onLayout={event => { view.current.width = event.nativeEvent.layout.width; reveal(); }} style={{ flexGrow: 0, borderRadius: geometry.radius }}
        contentContainerStyle={{ padding: geometry.padding - border, gap: geometry.gap }}>
        {items.map(item => {
          const selected = item.key === value;
          const ink = selected ? colors.surface : colors.textSecondary;
          const fill = ({ pressed, hovered }: PressState) => selected ? colors.text : !item.disabled && pressed ? colors.active : !item.disabled && hovered ? colors.hover : "transparent";
          return <Pressable key={item.key}
            onLayout={event => { const { x, width } = event.nativeEvent.layout; spots.current.set(item.key, { x, width }); if (selected) reveal(); }}
            {...(Platform.OS === "web" ? { href: item.disabled ? undefined : item.href, "aria-current": selected ? "page" : undefined } : {})}
            accessibilityRole={Platform.OS === "web" && item.href ? "link" : "button"}
            accessibilityLabel={navigationLabel(item.label, destinationBadge(item.badge), m.newContent, m.newCount)}
            accessibilityState={{ selected, disabled: !!item.disabled }} disabled={item.disabled}
            onPress={pressDestination(item, selected, onNavigate, onReselect)}
            style={(state: PressState) => ({ minWidth: geometry.itemSize, height: geometry.itemSize, borderRadius: geometry.radius,
              alignItems: "center", justifyContent: "center", paddingHorizontal: item.icon ? 0 : geometry.textPaddingX,
              backgroundColor: fill(state), opacity: item.disabled ? tokens.states.opacity.disabled : 1 })}>
            {(state: PressState) => {
              // The ring follows the fill under the badge (the inverted current item, hover or press).
              const ring = fill(state) === "transparent" ? colors.surface : fill(state);
              return item.icon
                ? <View style={{ width: geometry.iconSize, height: geometry.iconSize }}><KjunIcon name={item.icon} filled={selected} size={geometry.iconSize} color={ink} /><NavigationBadgeMark badge={destinationBadge(item.badge)} tone={item.badgeTone} ring={ring} iconSize={geometry.iconSize} /></View>
                : <View style={{ flexDirection: "row", alignItems: "center" }}><KText style={{ ...typeStyle('control'), color: ink }}>{item.label}</KText><NavigationBadgeMark badge={destinationBadge(item.badge)} tone={item.badgeTone} ring={ring} /></View>;
            }}
          </Pressable>;
        })}
      </ScrollView>
    </View>
  </View>;
}
export interface KjunBottomActionBarProps { description?: string; children: ReactNode;
  /** Keeps clear of the screen's safe area from KjunProvider (default true); false where the app already reserved it. */
  safeArea?: boolean;
  /** Whether the on-screen keyboard is up. Leave it out to follow the device's keyboard events (iOS, Android); Native Web has none, so pass it there. */
  keyboardVisible?: boolean; hideOnKeyboard?: boolean;
  /** Paints the surface background (default true); false lets the page background show through, so the bar does not read as a separate band. */
  surface?: boolean;
  /** "floating" is a capsule detached from the screen edge, like KjunFloatingNavigation: the description and the actions sit on one line and unsized buttons in it are lg pills. */
  variant?: "docked" | "floating";
  /** Names the bar as a region (landmark) that screen readers can jump to, e.g. "Order summary". */
  ariaLabel?: string;
  /** Native Web: pins the bar to the viewport's bottom edge while the page scrolls, keeping its own room at the end of the page flow (default false), as on Web. iOS and Android have no sticky view; there the bar already sits in the layout after the app's ScrollView, so the content is never under it. */
  sticky?: boolean }
export function KjunBottomActionBar({ description, children, safeArea = true, keyboardVisible: keyboardGiven, hideOnKeyboard = false, surface = true, variant = "docked", ariaLabel, sticky = false }: KjunBottomActionBarProps) {
  const { colors } = useKjunStyles(), insets = useKjunSafeArea();
  const [width, setWidth] = useState(0);
  const geometry = tokens.extensions.navigation;
  const wide = width >= tokens.responsive.bottomAction + geometry.padding * 2;
  const wrapping = Platform.OS === "web" ? { wordBreak: "keep-all", overflowWrap: "anywhere" } as TextStyle : {};
  const keyboardVisible = useKeyboardShown(keyboardGiven, hideOnKeyboard);
  const reportHeight = useKjunBottomBar(!(keyboardVisible && hideOnKeyboard));
  const region = ariaLabel ? { role: "region" as const, accessibilityLabel: ariaLabel } : {};
  if (keyboardVisible && hideOnKeyboard) return null;
  if (variant === "floating") {
    // Like Web: a capsule with KjunFloatingNavigation's offset, padding, outline and elevation. The bar keeps its place
    // at the bottom and paints nothing around the capsule; the description and the actions always share one line.
    const capsule = tokens.extensions.floatingNavigation, border = tokens.border.defaultWidth;
    return <BottomActionBarContext.Provider value={description ? false : "fill"}>
      <View {...region} onLayout={reportHeight} style={{ flexShrink: 0, minWidth: 0, maxWidth: "100%", paddingHorizontal: capsule.offset, paddingBottom: capsule.offset + (safeArea ? insets.bottom : 0), ...stickyBar(sticky) }}>
        {/* The outline is a border inside the box (a ring outside it on Web), so the padding gives it back. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: geometry.actionsGap, padding: capsule.padding - border, borderRadius: capsule.radius,
          borderWidth: border, borderColor: colors.border, backgroundColor: colors.surface, boxShadow: shadowLayers(capsule.elevation, colors) }}>
          {!!description && <KText numberOfLines={1} style={{ ...typeStyle("body"), color: colors.text, flex: 1, minWidth: 0, paddingLeft: capsule.textPaddingX }}>{description}</KText>}
          <ActionSizeContext.Provider value="lg"><ActionShapeContext.Provider value="pill">
            <View style={{ flexDirection: "row", alignItems: "center", gap: geometry.actionsGap, minWidth: 0, ...(description ? { flexShrink: 0 } : { flex: 1 }) }}>{content(children)}</View>
          </ActionShapeContext.Provider></ActionSizeContext.Provider>
        </View>
      </View>
    </BottomActionBarContext.Provider>;
  }
  return <BottomActionBarContext.Provider value={!wide}>
    <View {...region} onLayout={event => { setWidth(event.nativeEvent.layout.width); reportHeight(event); }} style={{
      flexShrink: 0, minWidth: 0, maxWidth: "100%", backgroundColor: surface ? colors.surface : "transparent",
      padding: geometry.padding, paddingBottom: geometry.padding + (safeArea ? insets.bottom : 0),
      gap: geometry.actionGap, flexDirection: wide ? "row" : "column", alignItems: wide ? "center" : "stretch", ...stickyBar(sticky),
    }}>
      {!!description && <KText style={{ ...typeStyle('body'), ...wrapping, color: colors.textSecondary, flex: wide ? 1 : undefined, minWidth: 0 }}>{description}</KText>}
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", alignItems: "center", gap: geometry.actionsGap, minWidth: 0, maxWidth: "100%", flexShrink: 1 }}>{content(children)}</View>
    </View>
  </BottomActionBarContext.Provider>;
}
