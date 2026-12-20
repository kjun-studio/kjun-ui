import { LayerScope, useLayerState } from "../../../shared/package-runtime/use-layer";
import { useContext, useEffect, useId, useRef, type ReactNode } from "react";
import { BackHandler, Platform, StyleSheet, View } from "react-native";
import { FeedbackOverlayContext } from "./overlay-host";

/**
 * The window of a sheet with dimFrom. A native Modal window takes every touch on the screen, so this sheet is drawn in
 * place instead, over the container it is rendered in (the screen's root view), and the screen behind keeps its touches
 * wherever the sheet and its backdrop are not. The Android back button closes it only while active and closeOnEsc is on.
 */
export function InPlaceSheetWindow({ visible, active, closeOnEsc, zIndex, onRequestClose, children }: {
  visible: boolean; active: boolean; closeOnEsc: boolean; zIndex: number; onRequestClose: () => void; children: ReactNode;
}) {
  const layers = useLayerState(), scope = useContext(LayerScope);
  const inactive = !!scope && !layers.isActive(scope);
  const host = useContext(FeedbackOverlayContext), id = "kjun-" + useId(), register = host?.register;
  useEffect(() => (visible && register ? register(id) : undefined), [visible, register, id]);
  const request = useRef(onRequestClose);
  request.current = onRequestClose;
  useEffect(() => {
    if (!visible || !active || !closeOnEsc || Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => { request.current(); return true; });
    return () => subscription.remove();
  }, [visible, active, closeOnEsc]);
  if (!visible) return null;
  return (
    <View
      accessibilityElementsHidden={inactive}
      importantForAccessibility={inactive ? "no-hide-descendants" : "auto"}
      style={[styles.cover, { zIndex }, inactive && styles.inactive]}
      {...(Platform.OS === "web" ? { inert: inactive, "aria-hidden": inactive || undefined } : {})}
    >
      {children}
      {host?.top === id && (
        <View style={styles.host}>
          {host.render()}
        </View>
      )}
    </View>
  );
}

// RN Web turns box-none into its own rules only in a compiled StyleSheet; inline, the value is not CSS and the cover swallows presses.
const styles = StyleSheet.create({
  cover: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, pointerEvents: "box-none" },
  inactive: { pointerEvents: "none" },
  host: { pointerEvents: "box-none", position: "absolute", inset: 0 },
  /** The sheet's root inside the cover: presses outside the panel and backdrop fall through. */
  root: { flex: 1, justifyContent: "flex-end", alignItems: "center", pointerEvents: "box-none" },
});
export const inPlaceRootStyle = styles.root;
