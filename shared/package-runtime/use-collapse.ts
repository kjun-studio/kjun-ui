import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** 닫힘 전환 중에는 본문을 유지하고, 닫힌 뒤에는 처음 연 적이 있는 본문만 보존한다. */
export function useCollapse(open: boolean, keepMounted: boolean, onSettled?: (open: boolean) => void) {
  const [phase, setPhase] = useState<"initial" | "visible" | "closed">(open ? "visible" : "initial");
  const settledOpen = useRef(open);
  const notify = useRef(onSettled);
  useLayoutEffect(() => { notify.current = onSettled; }, [onSettled]);
  useLayoutEffect(() => { if (open) setPhase("visible"); }, [open]);

  const settle = useCallback(() => {
    if (!open) setPhase("closed");
    // 첫 표시, 중간에 되돌린 전환, 열린 본문의 크기 변경은 알리지 않는다.
    if (settledOpen.current === open) return;
    settledOpen.current = open;
    notify.current?.(open);
  }, [open]);

  const visible = open || phase === "visible";
  return { visible, present: visible || (keepMounted && phase === "closed"), settle };
}
