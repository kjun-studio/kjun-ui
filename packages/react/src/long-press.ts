import { useCallback, useImperativeHandle, useRef, type Ref } from "react";
import { bindLongPress, longPressAttributes } from "../../../shared/package-runtime/long-press";
import { useLongPressCallback } from "../../../shared/package-runtime/use-long-press";

/** Keep the DOM binding stable while the app replaces an inline listener or ref. */
export function useLongPress<T extends HTMLElement>(handler: (() => void) | undefined, forwarded?: Ref<T>) {
  const invoke = useLongPressCallback(handler);
  const target = useRef<T | null>(null);
  useImperativeHandle(forwarded, () => target.current!, [invoke]);
  const ref = useCallback((node: T | null) => {
    target.current = node;
    if (!node) return;
    const dispose = invoke && bindLongPress(node, invoke);
    return () => { dispose?.(); target.current = null; };
  }, [invoke]);
  return invoke ? { ref, ...longPressAttributes } : { ref: forwarded ? ref : undefined };
}
