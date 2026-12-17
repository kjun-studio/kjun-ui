import { tokens } from "@kjun-ui/tokens";
import { COLLAPSE_FOLLOW_MS } from "./collapse-follow";

/** React와 Vue의 본문이 화면에 있는 동안만 높이를 추적한다. */
export function createCollapseMotion(initialOpen: boolean) {
  let previousOpen = initialOpen;
  let interrupted: number | undefined;
  return (root: HTMLElement, body: HTMLElement, open: boolean, reduced: boolean, settle: () => void) => {
    let animation: Animation | undefined, finished = false, changed = -Infinity;
    let lastHeight = body.getBoundingClientRect().height;
    const start = interrupted ?? (previousOpen ? root.getBoundingClientRect().height : 0);
    previousOpen = open;
    interrupted = undefined;

    function cancel() {
      if (!animation) return;
      animation.onfinish = null;
      animation.cancel();
      animation = undefined;
    }
    function finish() {
      animation = undefined;
      finished = true;
      root.style.height = open ? "auto" : "0px";
      root.removeAttribute("data-animating");
      settle();
    }
    function run(from: number, to: number) {
      cancel();
      if (reduced || from === to) return finish();
      root.setAttribute("data-animating", "");
      root.style.height = to + "px";
      animation = root.animate([{ height: from + "px" }, { height: to + "px" }], {
        duration: tokens.motion.collapse, easing: tokens.motion.easeOut,
      });
      animation.onfinish = finish;
    }
    run(start, open ? lastHeight : 0);
    const observer = open ? new ResizeObserver(() => {
      const height = body.getBoundingClientRect().height;
      if (height === lastHeight) return;
      // 안쪽 본문이 펼쳐지거나 크기가 매 프레임 바뀌면 전환을 다시 시작하지 않고 내용 높이를 따른다.
      const now = Date.now(), follow = finished && (now - changed < COLLAPSE_FOLLOW_MS || !!body.querySelector(".kjun-motion-collapse[data-animating]"));
      changed = now;
      if (follow) {
        cancel();
        finish();
      } else run(animation ? root.getBoundingClientRect().height : lastHeight, height);
      lastHeight = height;
    }) : undefined;
    observer?.observe(body);
    return () => {
      observer?.disconnect();
      if (!animation) return;
      interrupted = root.getBoundingClientRect().height;
      cancel();
      root.style.height = interrupted + "px";
    };
  };
}
