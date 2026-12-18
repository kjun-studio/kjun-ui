import { useEffect, useRef, type ReactNode } from "react";
import { BackHandler, Platform, StyleSheet, View } from "react-native";

/**
 * The window of a sheet with dimFrom. A native Modal window takes every touch on the screen, so this sheet is drawn in
 * place instead, over the container it is rendered in (the screen's root view), and the screen behind keeps its touches
 * wherever the sheet and its backdrop are not. The Android back button closes it as onRequestClose does for a Modal.
 */
export function InPlaceSheetWindow({ visible, zIndex, onRequestClose, children }: {
  visible: boolean; zIndex: number; onRequestClose: () => void; children: ReactNode;
}) {
  const request = useRef(onRequestClose);
  request.current = onRequestClose;
  useEffect(() => {
    if (!visible || Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => { request.current(); return true; });
    return () => subscription.remove();
  }, [visible]);
  if (!visible) return null;
  return <View style={[styles.cover, { zIndex }]}>{children}</View>;
}

// RN Web turns box-none into its own rules only in a compiled StyleSheet; inline, the value is not CSS and the cover swallows presses.
const styles = StyleSheet.create({
  cover: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, pointerEvents: "box-none" },
  /** The sheet's root inside the cover: presses outside the panel and backdrop fall through. */
  root: { flex: 1, justifyContent: "flex-end", alignItems: "center", pointerEvents: "box-none" },
});
export const inPlaceRootStyle = styles.root;
