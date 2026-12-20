import { useAfterClose } from "../../../shared/package-runtime/use-after-close";
import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { hasContent } from "../../../shared/package-runtime/content-presence";
import { LayerBackdrop, screenCover } from "./layer-backdrop";
import { LayerScope, useLayer } from "../../../shared/package-runtime/use-layer";
import { directionalShadow } from "../../../shared/package-runtime/elevation";
import { typeStyle } from "./typography";
import { tokens } from "@kjun-ui/tokens";
import { useState, type ReactNode } from "react";
import { Animated, Platform, ScrollView, View, useWindowDimensions, type ScrollViewProps } from "react-native";
import { drawerFrame } from "../../../shared/package-runtime/drawer-geometry";
import { useKeyboardOverlap } from "./keyboard-shown";
import { useNativePresence, motionEmphasized, nativeDriver } from "./motion";
import { KjunButton, KjunIcon } from "./button";
import { layerFooterItems } from "./modal";
import { KText,content } from "./internal";
import { ScopedNativeModal } from "./overlay-host";
import { useKjunSafeArea, useKjunStyles } from "./provider";

export interface KjunDrawerProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title?: string;
  /** The edge the drawer opens from. Bottom sheets are KjunSheet. */
  position?: "left" | "right";
  width?: number;
  closable?: boolean;
  closeOnOverlay?: boolean;
  closeOnEsc?: boolean;
  noPadding?: boolean;
  header?: ReactNode;
  /** Secondary actions in the title row, before the close button (such as a reset button). */
  headerActions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  /** Replaces the body's scroller with the app's own, such as a FlatList that draws only its visible rows or a ScrollView
   * whose ref and scroll events the app needs. It receives the props the drawer gives its own scroller (the body's size and
   * padding, keyboard taps, and children when there are any); spread them onto the scroller. The header, footer, size and
   * safe area stay the drawer's. */
  renderScrollView?: (props: ScrollViewProps) => ReactNode;
  onClose?: () => void;
  /** Called once after the close finishes and the layer has left the screen (not when it mounts closed or reopens during the exit). */
  onAfterClose?: () => void;
  ariaLabel?: string;
  /** Id of the element that describes the drawer (React Native Web aria-describedby). */
  ariaDescribedBy?: string;
  /** Keeps clear of KjunProvider's safe area (default true): the panel's content is padded clear of both insets. */
  safeArea?: boolean;
  /** Keeps the panel above the on-screen keyboard (devices only). */
  avoidKeyboard?: boolean;
}
export function KjunDrawer({
  open,
  onOpenChange,
  title,
  position = "right",
  width = tokens.extensions.drawer.width,
  closable = true,
  closeOnOverlay = true,
  closeOnEsc = true,
  noPadding = false,
  header,
  headerActions,
  footer,
  children,
  renderScrollView,
  onClose,
  onAfterClose,
  ariaLabel,
  ariaDescribedBy,
  safeArea = true,
  avoidKeyboard = true,
}: KjunDrawerProps) {
  const m = useKjunMessages();
  const { colors } = useKjunStyles(),
    insets = useKjunSafeArea(),
    window = useWindowDimensions(),
    geometry = tokens.extensions.drawer,
    compact = window.width <= tokens.responsive.drawer,
    // Phones: a side drawer leaves the sheet gap of page visible.
    panelWidth = Math.min(width, window.width - (compact ? geometry.sheetGap : 0)),
    // Without a title or header only the close button remains: no title band, no empty text.
    titled = !!title || hasContent(header),
    hasActions = hasContent(headerActions);
  // The modal root's own height: a resizing Android window shrinks it for the keyboard; elsewhere it equals the window.
  const [rootHeight, setRootHeight] = useState(0);
  const keyboard = useKeyboardOverlap(open && avoidKeyboard, rootHeight || window.height);
  const frame = drawerFrame({ windowHeight: rootHeight || window.height, safeAreaTop: safeArea ? insets.top : 0,
    safeAreaBottom: safeArea ? insets.bottom : 0, keyboard });
  // The entrance waits for the native window (see ScopedNativeModal).
  const [windowReady, setWindowReady] = useState(!nativeDriver);
  const motion = useNativePresence(open, tokens.motion.layerEnter, tokens.motion.layerExit, windowReady, 0, { enterEasing: motionEmphasized });
  const backdrop = useNativePresence(open, tokens.motion.backdrop, tokens.motion.backdropExit, windowReady, 0, { fade: tokens.motion.backdropExit });
  const close = () => {
    if (!open) return;
    onOpenChange(false);
    onClose?.();
  };
  const layer = useLayer(open, motion.present, "window", () => { if (closeOnEsc) close(); });
  // iOS keeps dismissing the native window after visible turns false; report once it is gone so the next drawer can open.
  const iosDismiss = Platform.OS === "ios";
  useAfterClose(motion.present, onAfterClose, !iosDismiss);
  // What the body's scroller gets, whether it is the drawer's own ScrollView or the app's (renderScrollView).
  const scroller: ScrollViewProps = {
    keyboardShouldPersistTaps: "handled",
    style: { flex: 1 },
    // No dividers, as on the web: the header's and the body's own padding space them, so the body drops its top padding
    // under a title and its bottom padding above a footer.
    contentContainerStyle: noPadding ? { padding: 0 } : { padding: geometry.bodyPadding,
      ...(titled ? { paddingTop: 0 } : closable ? { paddingTop: geometry.bareBodyPaddingTop } : {}) },
    ...(hasContent(children) ? { children: content(children) } : {}),
  };
  return (
    <LayerScope.Provider value={layer.id}>
    <ScopedNativeModal
      onWindowReady={setWindowReady}
      visible={motion.present}
      onDismiss={iosDismiss ? () => { if (!open) onAfterClose?.(); } : undefined}
      transparent
      onRequestClose={() => {
        if (closeOnEsc) close();
      }}
      animationType="none"
      // Like KjunModal: the window starts at the screen top, so keyboard overlap and safeAreaTop measure from y=0.
      statusBarTranslucent
    >
      <View
        onLayout={event => setRootHeight(event.nativeEvent.layout.height)}
        style={{ flex: 1, justifyContent: "flex-start", alignItems: position === "right" ? "flex-end" : "flex-start" }}
      >
        <Animated.View style={{ pointerEvents: open ? "auto" : "none", ...screenCover(), opacity: backdrop.opacity }}>
        <LayerBackdrop
          onPress={() => {
            if (closeOnOverlay) close();
          }}
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: colors.overlay,
          }}
        />
        </Animated.View>
        <Animated.View
          accessibilityElementsHidden={!open}
          importantForAccessibility={open ? "auto" : "no-hide-descendants"}
          {...(!open ? { inert: true } : {})}
          ref={node => { const entry = layer.state.entries.get(layer.id); if (entry && node && typeof node === 'object' && 'focus' in node) entry.root = node; }}
          accessibilityViewIsModal
          accessibilityLabel={ariaLabel || title || m.panel}
          {...(Platform.OS === "web"
            ? { role: "dialog", "aria-modal": true, ...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {}) }
            : {})}
          style={{ pointerEvents: open ? "auto" : "none",
            transform: [{ translateX: motion.progress.interpolate({ inputRange: [0, 1], outputRange: [(position === "left" ? -1 : 1) * panelWidth, 0] }) }],
            width: panelWidth,
            height: frame.height,
            paddingTop: frame.paddingTop,
            paddingBottom: frame.paddingBottom,
            borderRadius: geometry.radius,
            boxShadow: directionalShadow(tokens.extensions.drawer.elevation, position).map(({ colorRole, ...layer }) => ({ ...layer, color: colors[colorRole] })),
            backgroundColor: colors.surface,
          }}
        >
          {(titled || closable || hasActions) && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: titled ? "space-between" : "flex-end",
                paddingTop: geometry.paddingY,
                paddingBottom: titled ? geometry.paddingY : 0,
                paddingHorizontal: geometry.paddingX,
              }}
            >
              {titled && (
                <View style={{ flex: 1, paddingRight: geometry.titleActionGap }}>
                  {hasContent(header) ? content(header) : <KText accessibilityRole="header" style={typeStyle('sectionTitle')}>{title}</KText>}
                </View>
              )}
              {(hasActions || closable) && (
                // The last glyph sits on the content edge; its button inset hangs into the header padding.
                <View style={{ flexDirection: "row", alignItems: "center", gap: geometry.headerActionGap, marginRight: (geometry.closeIconSize - geometry.closeSize) / 2 }}>
                  {hasActions && content(headerActions)}
                  {closable && (
                    <KjunButton
                      size="sm"
                      variant="ghost"
                      ariaLabel={m.close}
                      onPress={close}
                      style={{ borderRadius: geometry.closeRadius, width: geometry.closeSize, height: geometry.closeSize, minWidth: 0, paddingHorizontal: 0, paddingVertical: 0 }}
                    ><KjunIcon name="x" size={geometry.closeIconSize} /></KjunButton>
                  )}
                </View>
              )}
            </View>
          )}
          {renderScrollView ? renderScrollView(scroller) : <ScrollView {...scroller} />}
          {hasContent(footer) && (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "flex-end",
                gap: geometry.footerGap,
                paddingTop: noPadding ? geometry.paddingY : 0,
                paddingBottom: geometry.paddingY,
                paddingHorizontal: geometry.paddingX,
              }}
            >
              {layerFooterItems(footer, false)}
            </View>
          )}
        </Animated.View>
      </View>
    </ScopedNativeModal>
    </LayerScope.Provider>
  );
}
