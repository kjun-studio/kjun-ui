import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { KjunSpinnerGlyph } from "./spinner-glyph";
import { shadowLayers } from "../../../shared/package-runtime/elevation";
import { tokens } from "@kjun-ui/tokens";
import { typeStyle } from "./typography";
import { createFeedbackController,type ToastItem } from "@kjun-ui/tokens";
import { toastPresentation, toastSwipeDistance } from "../../../shared/package-runtime/toast-presentation";
import { useEffect,useMemo,useRef } from "react";
import { AccessibilityInfo, Animated, PanResponder, Platform, View } from "react-native";
import { AccessiblePressable as Pressable } from "./a11y";
import { KjunIcon } from "./button";
import { KText } from "./internal";
import { useKjunStyles } from "./provider";
export function ToastView({
  toast,
  controller,
  narrow = true,
  uniform = false,
}: {
  toast: ToastItem;
  controller: ReturnType<typeof createFeedbackController>;
  /** Below the toast breakpoint; ToastStack passes it from the window width. */
  narrow?: boolean;
  /** Several cards on a wide screen share the widest card's width (the stack's column), as on the web. */
  uniform?: boolean;
}) {
  const m = useKjunMessages();
  const { colors } = useKjunStyles(), spec = tokens.extensions.toast;
  const reasons = useRef({ hover: Symbol("hover"), actionHover: Symbol("actionHover"),
    closeHover: Symbol("closeHover"), focus: Symbol("focus"), swipe: Symbol("swipe") }).current;
  useEffect(() => () => {
    // Pointer and focus hold the whole stack, so a card leaving under the pointer releases its holds.
    for (const reason of Object.values(reasons)) { controller.releaseAll(reason); controller.resumeToast(toast.id, reason); }
  }, [controller, toast.id, reasons]);
  const { tone, icon, customIcon, compact, closable, sideAction, role, live, spoken } = toastPresentation(toast);
  // iOS has no live regions, so VoiceOver hears a toast only when it is announced; Android uses the region below.
  useEffect(() => {
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(spoken);
  }, [spoken]);
  const dismiss = (reason: "close" | "action") => controller.closeToast(toast.id, reason);
  // A sideways swipe past the distance closes the toast; a shorter one springs back and resumes its time.
  const drag = useRef(new Animated.Value(0)).current;
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy) && Math.abs(g.dx) > toastSwipeDistance() / 8,
    onPanResponderGrant: () => controller.pauseToast(toast.id, reasons.swipe),
    onPanResponderMove: (_, g) => drag.setValue(g.dx),
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) >= toastSwipeDistance()) {
        // A closing swipe carries the card on in its direction instead of the usual exit toward the edge.
        Animated.timing(drag, { toValue: Math.sign(g.dx) * (spec.maxWidth + spec.inset), duration: tokens.motion.toastExit, useNativeDriver: Platform.OS !== "web" }).start();
        dismiss("close");
        return;
      }
      Animated.timing(drag, { toValue: 0, duration: tokens.motion.toastMove, useNativeDriver: Platform.OS !== "web" }).start();
      controller.resumeToast(toast.id, reasons.swipe);
    },
    onPanResponderTerminate: () => {
      drag.setValue(0);
      controller.resumeToast(toast.id, reasons.swipe);
    },
  }), [controller, toast.id, reasons, drag]);
  const fade = drag.interpolate({ inputRange: [-2, 0, 2].map((step) => step * toastSwipeDistance()), outputRange: [0, 1, 0] });
  const line = typeStyle("control").lineHeight, touch = Math.max(spec.closeSize, tokens.native.minimumTouchTarget);
  // Like the web: on a narrow screen the close button lays out at the touch size; on a wide one it lays out at its drawn
  // size (so a capsule stays at its own height) and reaches the touch size through hitSlop.
  const target = narrow ? touch : spec.closeSize, slop = (touch - target) / 2;
  // A danger toast colours its heading, or its one line; every other tone keeps colour in the icon.
  const heading = tone === "danger" ? colors.danger : colors.text;
  // Korean wraps between words: iOS by its line-break strategy, Native Web by CSS (as in Alert); Android keeps its default.
  const words = { lineBreakStrategyIOS: "hangul-word" as const };
  const wordStyle = Platform.OS === "web" ? ({ wordBreak: "keep-all" } as object) : null;
  const action = toast.action && (
    <Pressable
      accessibilityRole="button"
      // Nested Pressables own their hover gesture in Native Web.
      onHoverIn={() => controller.holdAll(reasons.actionHover)}
      onHoverOut={() => controller.releaseAll(reasons.actionHover)}
      onFocus={() => controller.holdAll(reasons.focus)}
      onBlur={() => controller.releaseAll(reasons.focus)}
      onPress={() => {
        try {
          toast.action?.onClick();
        } finally {
          dismiss("action");
        }
      }}
      // Beside the message it follows the close button's size and slop; under a heading it keeps the touch height.
      hitSlop={sideAction && slop ? { top: slop, bottom: slop } : undefined}
      style={{ minHeight: sideAction ? target : touch, justifyContent: "center", alignSelf: "flex-start" }}
    >
      {/* Hover and press dim the label to the secondary text colour, as on the web. */}
      {({ pressed, hovered }: any) => (
        <KText style={{ ...typeStyle("control"), color: pressed || hovered ? colors.textSecondary : colors.text, textDecorationLine: "underline" }}>
          {toast.action!.label}
        </KText>
      )}
    </Pressable>
  );
  return (
    <Pressable
      accessible={false}
      onHoverIn={() => controller.holdAll(reasons.hover)}
      onHoverOut={() => controller.releaseAll(reasons.hover)}
      // Like the web: capsules centre on a narrow screen and share the cards' end edge on a wide one.
      // A card fills a phone's width; on a wide screen it hugs its content between the card widths, or stretches to the
      // column's width when several cards share it.
      style={compact ? { alignSelf: narrow ? "center" : "flex-end", maxWidth: "100%" } : narrow ? { width: "100%" }
        : { alignSelf: uniform ? "stretch" : "flex-end", minWidth: spec.minWidth, maxWidth: spec.maxWidth }}
    >
      <Animated.View
        {...swipe.panHandlers}
        // Native Web keeps a selector for tests and apps; it is not part of the visual contract.
        {...(Platform.OS === "web" ? { dataSet: { kjunToast: tone } } : {})}
        // React Native's role list has no "status"; Native Web maps it through role.
        accessibilityRole={role === "alert" ? "alert" : "text"}
        {...({ role } as object)}
        accessibilityLiveRegion={live}
        style={{
          transform: [{ translateX: drag }],
          opacity: fade,
          flexDirection: "row",
          alignItems: compact ? "center" : "flex-start",
          gap: compact ? spec.compact.gap : spec.gap,
          ...(compact ? {
            minHeight: spec.compact.height,
            paddingLeft: spec.compact.paddingStart,
            paddingRight: spec.compact.paddingEnd,
            borderRadius: spec.compact.radius,
          } : {
            paddingVertical: spec.paddingY,
            paddingLeft: spec.paddingStart,
            paddingRight: sideAction || closable ? spec.paddingEnd : spec.paddingStart,
            borderRadius: spec.radius,
          }),
          backgroundColor: colors.surface,
          boxShadow: shadowLayers(spec.elevation, colors),
          borderWidth: tokens.border.defaultWidth,
          borderColor: colors.border,
        }}
      >
        {!!icon && <View style={{ height: line, justifyContent: "center",
          // A triangle's optical center sits below its box center (as in Alert); an app icon keeps its own.
          transform: tone === "warning" && !toast.loading && !customIcon ? [{ translateY: -spec.warningIconLift }] : undefined }}>
          {toast.loading ? <KjunSpinnerGlyph size={spec.iconSize} color={colors[`${tone}Accent`]} /> : <KjunIcon name={icon} size={spec.iconSize} color={colors[`${tone}Accent`]} />}
        </View>}
        <View style={compact ? { flexShrink: 1 } : { flex: 1, minWidth: 0 }}>
          {!!toast.title && (
            <KText {...words} style={[{ ...typeStyle("control"), color: heading, marginBottom: spec.titleGap }, wordStyle]}>
              {toast.title}
            </KText>
          )}
          <KText {...words} style={[toast.title ? { ...typeStyle("body"), color: colors.textSecondary } : { ...typeStyle("label"), color: heading }, wordStyle]}>
            {toast.message}
          </KText>
          {!sideAction && action && <View style={{ marginTop: spec.actionGap - (touch - line) / 2,
            marginBottom: (line - touch) / 2 }}>{action}</View>}
        </View>
        {(sideAction || closable) && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: spec.sideGap, marginVertical: compact ? 0 : (line - target) / 2 }}>
            {sideAction && action}
            {closable && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={m.closeNotification}
                hitSlop={slop ? { top: slop, bottom: slop, left: slop, right: slop } : undefined}
                onHoverIn={() => controller.holdAll(reasons.closeHover)}
                onHoverOut={() => controller.releaseAll(reasons.closeHover)}
                onFocus={() => controller.holdAll(reasons.focus)}
                onBlur={() => controller.releaseAll(reasons.focus)}
                onPress={() => dismiss("close")}
                style={{ minWidth: target, minHeight: target, alignItems: "center", justifyContent: "center" }}
              >
                {({ pressed, hovered }: any) => (
                  // The drawn square keeps the web close size; the touch target around it stays larger.
                  <View style={{ width: spec.closeSize, height: spec.closeSize, alignItems: "center", justifyContent: "center",
                    borderRadius: spec.closeRadius,
                    backgroundColor: pressed ? colors.hover : hovered ? colors.secondary : "transparent" }}>
                    <KjunIcon name="x" size={spec.closeIconSize} color={pressed || hovered ? colors.text : colors.textSecondary} />
                  </View>
                )}
              </Pressable>
            )}
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}
