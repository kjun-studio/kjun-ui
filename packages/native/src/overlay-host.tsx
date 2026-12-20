import { LayerScope, useLayerState } from "../../../shared/package-runtime/use-layer";
import {
createContext,
useContext,
useEffect,
useId,
useRef,
type ReactNode,
} from "react";
import { Platform,StyleSheet,View,type ModalProps } from "react-native";
import { ModalWindow } from './modal-window';
import { useKjunSafeArea } from './provider';
export interface FeedbackOverlayHost {
  top: string | undefined;
  register: (id: string) => () => void;
  render: () => ReactNode;
}
export const FeedbackOverlayContext = createContext<FeedbackOverlayHost | null>(
  null
);
// Keep feedback in the top native window; a sibling View cannot paint above Modal.
// onWindowReady(true) comes once a device shows the window at its final size, false when that window goes. Until then an
// entrance would run unseen: a device window appears well after its first render, then grows behind the system bars.
export function ScopedNativeModal({ children, visible, onWindowReady, ...props }: ModalProps & { onWindowReady?: (ready: boolean) => void }) {
  const layers = useLayerState(), scope = useContext(LayerScope);
  const entry = scope ? layers.entries.get(scope) : undefined;
  // Keep the last window when the layer entry is removed at the end of the exit: a new key would remount the
  // dismissing iOS Modal and drop its onDismiss. A new opening raises order, so it still gets a new window.
  const last = useRef(0);
  if (entry) last.current = entry.order;
  const generation = last.current;
  // The layer registers just after the first render and gives the window its key. Opening before that shows a window that is
  // replaced at once, which flashes on devices. Once registered, the window stays for the exit even after the entry is gone.
  const registered = useRef(false);
  if (!visible) registered.current = false;
  else if (entry || !scope) registered.current = true;
  const shown = !!visible && registered.current;
  // A bottom inset means the app already draws behind Android's navigation bar, so a window that covers the status bar covers
  // that bar too. Otherwise the window ends above it and the bar turns black while the window is open.
  const insets = useKjunSafeArea(), behindNavigationBar = !!props.statusBarTranslucent && insets.bottom > 0;
  const inactive = !!scope && !layers.isActive(scope);
  const host = useContext(FeedbackOverlayContext),
    id = "kjun-" + useId(),
    register = host?.register;
  useEffect(
    () => (shown && register ? register(id) : undefined),
    [shown, register, id, generation]
  );
  const frame = useRef(0);
  const reportReady = () => {
    cancelAnimationFrame(frame.current);
    // The system bars' size change arrives just after onShow.
    frame.current = requestAnimationFrame(() => { frame.current = requestAnimationFrame(() => onWindowReady?.(true)); });
  };
  useEffect(() => {
    if (Platform.OS === "web" || !shown || !onWindowReady) return;
    // Never leave the content hidden if a platform drops onShow.
    const fallback = setTimeout(() => onWindowReady(true), 1000);
    return () => { clearTimeout(fallback); cancelAnimationFrame(frame.current); onWindowReady(false); };
  }, [shown, generation, onWindowReady]);
  return (
    // Native windows open in their own platform stack. A new opening must create
    // a new window even when an interrupted exit retained the old surface.
    <ModalWindow generation={generation} navigationBarTranslucent={behindNavigationBar} {...props} visible={shown}
      {...(Platform.OS === "web" || !onWindowReady ? {} : { onShow: reportReady })}
      accessibilityElementsHidden={inactive} importantForAccessibility={inactive ? "no-hide-descendants" : "auto"}
      // RN Web drops `inert`; an exiting or covered window must still let presses through.
      style={{ pointerEvents: inactive ? "none" : undefined }}
      {...(Platform.OS === "web" ? { inert: inactive, "aria-hidden": inactive || undefined } : {})}
    >
      {children}
      {host?.top === id && (
        <View style={styles.host}>
          {host.render()}
        </View>
      )}
    </ModalWindow>
  );
}

// RN Web turns box-none into its own rules only in a compiled StyleSheet; inline, the value is not CSS and the host swallows presses.
const styles = StyleSheet.create({ host: { pointerEvents: "box-none", position: "absolute", inset: 0 } });
