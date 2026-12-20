import { useAfterClose } from "../../../shared/package-runtime/use-after-close";
import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { content, FontText } from "./internal";
import { hasContent } from "../../../shared/package-runtime/content-presence";
import { LayerBackdrop, screenCover } from "./layer-backdrop";
import { LayerScope, useLayer } from "../../../shared/package-runtime/use-layer";
import { typeStyle } from "./typography";
import { useLayoutEffect, useState } from "react";
import { FormActionsContext } from "./form-actions-context";
import { formActionsNeedStack } from "../../../shared/package-runtime/form-actions";
import { Animated } from "react-native";
import { useNativePresence, useMotionValue, motionIn, motionOut, nativeDriver } from "./motion";
import { tokens,type InputSize } from "@kjun-ui/tokens";
import { Children, Fragment, cloneElement, isValidElement, type ReactNode } from "react";
import {
KeyboardAvoidingView,
Platform,
ScrollView,
useWindowDimensions,
View
} from "react-native";
import { KjunButton, KjunIcon } from "./button";
import { useActionSize } from "../../../shared/package-runtime/action-size";
import { ScopedNativeModal } from "./overlay-host";
import { useKjunSafeArea, useKjunStyles } from "./provider";
import { nativeModalCloseStyle } from "../../../shared/package-runtime/modal-geometry";
export interface KjunFormActionsProps {
  size?: InputSize;
  cancelText?: string;
  confirmText?: string;
  showCancel?: boolean;
  showConfirm?: boolean;
  cancelDisabled?: boolean;
  confirmDisabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "danger" | "success";
  cancelVariant?: "ghost" | "secondary";
  /** The buttons fill the row: true gives each the same width, "primary" makes the confirm button twice as wide as cancel.
   * Stacked rows are full width either way. */
  fill?: boolean | "primary";
  onCancel?: () => void;
  onConfirm?: () => void;
}
export function KjunFormActions({
  size: requested,
  cancelText,
  confirmText,
  showCancel = true,
  showConfirm = true,
  cancelDisabled = false,
  confirmDisabled = false,
  loading = false,
  variant = "primary",
  cancelVariant = "ghost",
  fill = false,
  onCancel,
  onConfirm,
}: KjunFormActionsProps) {
  const m = useKjunMessages();
  // Unset, the buttons take the size of the container they sit in (a Popover, an Alert), else lg.
  const size = useActionSize(requested, "lg");
  cancelText ??= m.cancel;
  confirmText ??= m.save;
  const { fontFamily } = useKjunStyles();
  const [width, setWidth] = useState(0), [measurements, setMeasurements] = useState<Record<string, number>>({});
  const labels = [showCancel && { text: cancelText }, showConfirm && { text: confirmText }].filter(Boolean) as { text: string }[];
  const keyFor = (text: string) => `${fontFamily}:${size}:${text}`;
  const widths = labels.map(label => measurements[keyFor(label.text)] === undefined ? 0 :
    Math.max(tokens.button.minWidths[size], measurements[keyFor(label.text)] + tokens.button.paddingX[size] * 2));
  const stacked = formActionsNeedStack(width, widths, tokens.modal.actionsGap);
  // Like Web [data-fill]: equal shares, or a confirm button twice as wide; a stacked column already stretches them. The shares
  // are widths that add up to the row less the gap, so button padding does not skew the split; one button fills the row.
  const parts = fill === "primary" ? [1, 2] : [1, 1], both = showCancel && showConfirm;
  const share = (index: number) => !fill || stacked ? undefined : !both || !width ? { flexGrow: 1, flexBasis: 0 }
    : { width: (width - tokens.modal.actionsGap) * parts[index] / (parts[0] + parts[1]), flexShrink: 1 };
  return (
    <FormActionsContext.Provider value={{ stacked }}>
    <View
      onLayout={event => setWidth(event.nativeEvent.layout.width)}
      style={{
        // Like Web: stacked, the confirm button goes on top and cancel under it; the reading order stays cancel → confirm.
        flexDirection: stacked ? "column-reverse" : "row",
        flexWrap: "wrap",
        justifyContent: "flex-end",
        alignItems: stacked ? "stretch" : "center",
        gap: tokens.modal.actionsGap,
        width: "100%", maxWidth: "100%", minWidth: 0,
      }}
    >
      <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={{ pointerEvents: "none", position: 'absolute', left: 0, top: 0, width: '100%', height: 0, overflow: 'hidden', opacity: 0, flexDirection: 'row' }}>
        {labels.map((label, index) => <FontText key={index + keyFor(label.text)} numberOfLines={1}
          onLayout={event => { const value = event.nativeEvent.layout.width; setMeasurements(old => old[keyFor(label.text)] === value ? old : { ...old, [keyFor(label.text)]: value }); }}
          style={{ fontFamily, ...typeStyle(tokens.button.typography[size]), flexShrink: 0 }}>{label.text}</FontText>)}
      </View>
      {showCancel && (
        <KjunButton
          size={size}
          variant={cancelVariant}
          disabled={cancelDisabled}
          style={share(0)}
          onPress={onCancel}
        >
          {cancelText}
        </KjunButton>
      )}
      {showConfirm && (
        <KjunButton
          size={size}
          variant={variant}
          disabled={confirmDisabled}
          loading={loading}
          style={share(1)}
          onPress={onConfirm}
        >
          {confirmText}
        </KjunButton>
      )}
    </View>
    </FormActionsContext.Provider>
  );
}
// Like the web footer (Modal and Drawer): buttons gather at the end; a phone's Modal or bottom sheet shares the width between them (form actions too,
// unless the app chose fill="primary"), and a single wrapper (the app's own action layout) keeps the full row.
export function layerFooterItems(footer: ReactNode, share: boolean) {
  // A fragment's children are the row's items.
  const items = Children.toArray(footer).flatMap(item => isValidElement<{ children?: ReactNode }>(item) && item.type === Fragment ? Children.toArray(item.props.children) : [item]);
  const own = items.length === 1 && !(isValidElement(items[0]) && items[0].type === KjunButton);
  if (!share && !own) return items.map(item => content(item));
  // A shared button fills its share, as on the web.
  return items.map((item, index) => <View key={index} style={{ flexGrow: 1, flexShrink: 1, flexBasis: own ? "100%" : 0, minWidth: 0 }}>
    {isValidElement<{ block?: boolean }>(item) && item.type === KjunButton ? cloneElement(item, { block: true })
      : share && isValidElement<{ fill?: boolean | "primary" }>(item) && item.type === KjunFormActions && item.props.fill !== "primary" ? cloneElement(item, { fill: true })
      : content(item)}
  </View>);
}
export interface KjunModalProps {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  onClose?: () => void;
  /** Called once after the close finishes and the layer has left the screen (not when it mounts closed or reopens during the exit). */
  onAfterClose?: () => void;
  onCancel?: () => void;
  onConfirm?: () => void;
  title?: string;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  closable?: boolean;
  closeOnOverlay?: boolean;
  closeOnEsc?: boolean;
  showHeader?: boolean;
  showFooter?: boolean;
  showConfirmButton?: boolean;
  showCancelButton?: boolean;
  confirmText?: string;
  cancelText?: string;
  confirmDisabled?: boolean;
  loading?: boolean;
  noPadding?: boolean;
  height?: number;
  confirmVariant?: "primary" | "danger" | "success";
  footerSize?: InputSize;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  ariaLabel?: string;
  /** Text that describes the dialog (e.g. its message), read after its name (accessibilityHint). */
  ariaDescription?: string;
  /** Id of the element that describes the dialog (React Native Web aria-describedby). */
  ariaDescribedBy?: string;
  /** "alertdialog" for a window that asks the user to confirm or acknowledge something (a confirmation, a warning). On React Native Web it sets the role; native screen readers read it as a dialog. */
  role?: "dialog" | "alertdialog";
}
export function KjunModal({
  open,
  onOpenChange,
  onClose,
  onAfterClose,
  onCancel,
  onConfirm,
  title = "",
  size = "md",
  closable = true,
  closeOnOverlay = true,
  closeOnEsc = true,
  showHeader = true,
  showFooter = false,
  showConfirmButton = true,
  showCancelButton = true,
  confirmText,
  cancelText,
  confirmDisabled = false,
  loading = false,
  noPadding = false,
  height,
  confirmVariant = "primary",
  footerSize = "md",
  header,
  footer,
  children,
  ariaLabel,
  ariaDescription,
  ariaDescribedBy,
  role = "dialog",
}: KjunModalProps) {
  const m = useKjunMessages();
  confirmText ??= m.confirm;
  cancelText ??= m.cancel;
  const { colors: c, fontFamily } = useKjunStyles();
  const window = useWindowDimensions(), insets = useKjunSafeArea();
  // Height left for the dialog between the safe areas and the modal inset.
  const room = Math.max(0, window.height - 2 * tokens.modal.mobileInset - insets.top - insets.bottom);
  // The entrance waits for the native window (see ScopedNativeModal).
  const [windowReady, setWindowReady] = useState(!nativeDriver);
  const motion = useNativePresence(open, tokens.motion.layerEnter, tokens.motion.layerExit, windowReady, 0, { fade: tokens.motion.backdropExit });
  const offset = useMotionValue(open ? 0 : tokens.motionDistance.modalExit, open ? tokens.motion.layerEnter : tokens.motion.layerExit, tokens.motionDistance.modalEnter, open ? motionOut : motionIn, true);
  const backdrop = useNativePresence(open, tokens.motion.backdrop, tokens.motion.backdropExit, windowReady, 0, { fade: tokens.motion.backdropExit });
  useLayoutEffect(() => { if (!motion.present) { offset.stopAnimation(); offset.setValue(tokens.motionDistance.modalEnter); } }, [motion.present, offset]);
  // Without a title or header only the close button remains: no title band, no empty text.
  const titled = showHeader && (hasContent(header) || !!title.trim()), bare = showHeader && !titled && closable;
  const close = () => {
    // While the confirm action runs the window stays open (as Confirm and Prompt do while busy).
    if (!open || loading) return;
    onOpenChange(false);
    onClose?.();
  };
  const width =
    size === "full"
      ? window.width - 2 * tokens.modal.mobileInset
      : window.width <= tokens.responsive.modal
      ? window.width - 2 * tokens.modal.mobileInset
      : Math.min(tokens.modal.widths[size], window.width - 2 * tokens.modal.mobileInset);
  const layer = useLayer(open, motion.present, "window", () => { if (closeOnEsc) close(); });
  // Phones: the footer buttons share the row, as on the web.
  const compact = window.width <= tokens.responsive.modal;
  // iOS keeps dismissing the native window after visible turns false; report once it is gone so the next sheet can open.
  const iosDismiss = Platform.OS === "ios";
  useAfterClose(motion.present, onAfterClose, !iosDismiss);
  return (
    <LayerScope.Provider value={layer.id}>
    <ScopedNativeModal
      onWindowReady={setWindowReady}
      visible={motion.present}
      onDismiss={iosDismiss ? () => { if (!open) onAfterClose?.(); } : undefined}
      transparent
      animationType="none"
      onRequestClose={() => {
        if (closeOnEsc) close();
      }}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: tokens.modal.mobileInset,
          // The window starts at the screen top, so the dialog keeps clear of the status bar and home indicator.
          paddingTop: tokens.modal.mobileInset + insets.top,
          paddingBottom: tokens.modal.mobileInset + insets.bottom,
        }}
      >
        <Animated.View style={{ pointerEvents: open ? "auto" : "none", ...screenCover(), opacity: backdrop.opacity }}>
        <LayerBackdrop
          onPress={() => {
            if (closeOnOverlay) close();
          }}
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: c.overlay,
          }}
        />
        </Animated.View>
        <Animated.View
         
          accessibilityElementsHidden={!open}
          importantForAccessibility={open ? "auto" : "no-hide-descendants"}
          {...(!open ? { inert: true } : {})}
          ref={node => { const entry = layer.state.entries.get(layer.id); if (entry && node && typeof node === 'object' && 'focus' in node) entry.root = node; }}
          accessibilityViewIsModal
          accessibilityLabel={ariaLabel || title || m.dialog}
          accessibilityHint={ariaDescription}
          {...(Platform.OS === "web"
            ? { role, "aria-modal": true, ...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {}) }
            : {})}
          style={{ pointerEvents: open ? "auto" : "none",
            opacity: motion.opacity,
            transform: [{ translateY: offset }],
            width,
            maxHeight:
              window.width <= tokens.responsive.modal && size !== "full"
                ? Math.min(window.height * 0.85, room)
                : room,
            height:
              height || (size === "full" ? room : undefined),
            backgroundColor: c.surface,
            borderRadius: tokens.modal.radius,
            overflow: "hidden",
            boxShadow: tokens.modal.elevation.map(({ colorRole, ...layer }) => ({ ...layer, color: c[colorRole] })),
          }}
        >
          {(titled || bare) && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingHorizontal: tokens.modal.padding,
                paddingTop: tokens.modal.headerPaddingY,
                // No dividers, as on the web: the header's bottom padding is the gap to the body.
                paddingBottom: bare ? 0 : tokens.modal.headerPaddingY,
              }}
            >
              {titled && <View style={{ flex: 1, paddingRight: tokens.modal.titleActionGap }}>
                {hasContent(header) ? content(header) : (
                  <FontText
                    accessibilityRole="header"
                    style={{
                      fontFamily,
                      ...typeStyle({ ...tokens.typography.sectionTitle, fontSizePx: tokens.modal.titleSize,
                        lineHeightPx: tokens.modal.titleLineHeight, fontWeight: tokens.modal.titleWeight }),
                      color: c.text,
                    }}
                  >
                    {title}
                  </FontText>
                )}
              </View>}
              {closable && (
                <KjunButton
                  variant="ghost"
                  size="sm"
                  ariaLabel={m.close}
                  disabled={loading}
                  onPress={close}
                  style={nativeModalCloseStyle}
                ><KjunIcon name="x" size={tokens.modal.closeIconSize} /></KjunButton>
              )}
            </View>
          )}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={noPadding ? { padding: 0 } : { padding: tokens.modal.padding,
              ...(bare ? { paddingTop: tokens.modal.bareBodyPaddingTop } : titled ? { paddingTop: 0 } : {}) }}
            style={{ flexGrow: 0, flexShrink: 1 }}
          >
            {children}
          </ScrollView>
          {(showFooter || hasContent(footer)) && (
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                gap: tokens.modal.footerGap,
                // The body's bottom padding is the gap to the footer.
                paddingTop: noPadding ? tokens.modal.headerPaddingY : 0,
                paddingBottom: tokens.modal.headerPaddingY,
                paddingHorizontal: tokens.modal.padding,
              }}
            >
              {hasContent(footer) ? layerFooterItems(footer, compact) : (
                <KjunFormActions
                  size={footerSize}
                  cancelVariant="secondary"
                  showCancel={showCancelButton}
                  showConfirm={showConfirmButton}
                  cancelText={cancelText}
                  confirmText={confirmText}
                  cancelDisabled={loading}
                  confirmDisabled={confirmDisabled}
                  loading={loading}
                  variant={confirmVariant}
                  fill={compact}
                  onConfirm={onConfirm}
                  onCancel={() => {
                    onCancel?.();
                    close();
                  }}
                />
              )}
            </View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </ScopedNativeModal>
    </LayerScope.Provider>
  );
}
