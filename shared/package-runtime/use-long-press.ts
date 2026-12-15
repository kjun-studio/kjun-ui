import { useCallback, useLayoutEffect, useRef } from "react";

/** Use the latest committed listener throughout a hold. A press that loses
 * its listener (including disabled/busy) must not revive on re-enable. */
export function useLongPressCallback<Args extends unknown[]>(handler?: ((...args: Args) => void) | null) {
  const latest = useRef(handler);
  useLayoutEffect(() => {
    latest.current = handler;
    return () => { latest.current = undefined; };
  }, [handler]);
  const invoke = useCallback((...args: Args) => latest.current?.(...args), []);
  return handler ? invoke : undefined;
}
