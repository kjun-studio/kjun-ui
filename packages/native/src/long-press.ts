import { useLongPressCallback } from "../../../shared/package-runtime/use-long-press";
import { tokens } from "@kjun-ui/tokens";
import { useLayoutEffect, useRef } from "react";
import { Platform, type GestureResponderEvent, type PressableProps } from "react-native";

type PressHandlers = Pick<PressableProps, "onLongPress" | "delayLongPress" | "onPressIn" | "onPressOut">;

// Native Web forwards the original React event, as it does for a regular press.
// Capture Shift+Enter before the web press responder can turn it into a tap.
function shortcuts(invoke: (event: GestureResponderEvent) => void) {
  return {
    "aria-keyshortcuts": "Shift+Enter",
    onKeyDownCapture(event: GestureResponderEvent & { key: string; shiftKey: boolean; repeat: boolean }) {
      if (event.defaultPrevented || !event.shiftKey || event.key !== "Enter") return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) invoke(event);
    },
    onContextMenu(event: GestureResponderEvent & { button: number }) {
      // PressResponder prevents the touch menu for a hold it already handles.
      if (event.defaultPrevented || event.button !== 2) return;
      event.preventDefault();
      event.stopPropagation();
      invoke(event);
    },
  };
}

/** Pressability owns timing, scrolling, movement and release. Invalidate the current
 * press when it becomes unavailable, even if it becomes available again before release. */
export function useNativeLongPress({ onLongPress, delayLongPress, onPressIn, onPressOut }: PressHandlers, blocked: boolean): PressHandlers & Partial<ReturnType<typeof shortcuts>> {
  const invoke = useLongPressCallback(blocked ? undefined : onLongPress);
  const armed = useRef(false);
  useLayoutEffect(() => () => { armed.current = false; }, [invoke]);
  if (!invoke) return { onLongPress: undefined, onPressIn, onPressOut };
  return {
    ...(Platform.OS === "web" && shortcuts(invoke)),
    delayLongPress: delayLongPress ?? tokens.extensions.calendar.longPressDelay,
    onPressIn(event) { armed.current = true; onPressIn?.(event); },
    onPressOut(event) { armed.current = false; onPressOut?.(event); },
    onLongPress(event) {
      if (!armed.current) return;
      armed.current = false;
      invoke(event);
    },
  };
}
