import { ref, watch, type PropType } from "vue";
import { bindLongPress, longPressAttributes } from "../../../../shared/package-runtime/long-press";

// Like @day-long-press, declare the listener as a prop so its absence is observable.
export const longPressProps = {
  /** @long-press: hold for 500ms, right click or press Shift+Enter. */
  onLongPress: { type: Function as PropType<() => void>, default: undefined },
} as const;

export function useLongPress(handler: () => (() => void) | undefined, root = ref<HTMLElement | null>(null)) {
  watch([root, () => !!handler()], ([node, enabled], _, cleanup) => {
    if (node && enabled) cleanup(bindLongPress(node, () => handler()?.()));
  }, { flush: "post" });
  return () => handler() ? { ref: root, ...longPressAttributes } : { ref: root };
}
