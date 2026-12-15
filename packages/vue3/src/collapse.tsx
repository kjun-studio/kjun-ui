import { onBeforeUnmount, onMounted, ref, watch, type ExtractPublicPropTypes, type SlotsType, type VNodeChild } from "vue";
import { defineComponent } from "./runtime/component";
import { tokens } from "@kjun-ui/tokens";
import { useReducedMotion } from "./runtime/presence";

const collapseProps = {
  id: { type: String, default: undefined },
  open: { type: Boolean, required: true },
  /** Once opened, the body stays mounted (inert, hidden from assistive technology) while closed. */
  keepMounted: { type: Boolean, default: false },
} as const;
export type KjunCollapseProps = ExtractPublicPropTypes<typeof collapseProps>;

/** Height motion for disclosure content; the closed body stays mounted until its exit ends. */
export const KjunCollapse = defineComponent({
  name: "KjunCollapse",
  props: collapseProps,
  /** Each event reports a finished change of state (opened or closed), once its height motion has ended; not the first render,
   * a change that was reversed before it finished, or the body resizing while open. */
  emits: { "after-open": () => true, "after-close": () => true },
  slots: Object as SlotsType<{ default?: () => VNodeChild }>,
  setup(props, { slots, emit }) {
    const reduced = useReducedMotion();
    const retained = ref(props.open);
    const root = ref<HTMLElement | null>(null), body = ref<HTMLElement | null>(null);
    let animation: Animation | null = null, previous = props.open, interrupted: number | null = null;
    let dispose: (() => void) | undefined, settledOpen = props.open;
    const opened = ref(props.open);
    watch(() => props.open, open => { if (open) opened.value = true; });
    const present = () => props.open || retained.value || (props.keepMounted && opened.value);
    const run = () => {
      dispose?.(); dispose = undefined;
      const el = root.value, inner = body.value, open = props.open;
      if (!el || !inner) return;
      let disposed = false;
      const wasOpen = previous;
      previous = open;
      let lastHeight = inner.getBoundingClientRect().height;
      const animate = (from?: number) => {
        const start = from ?? interrupted ?? (animation ? el.getBoundingClientRect().height : wasOpen ? el.getBoundingClientRect().height : 0);
        interrupted = null;
        animation?.cancel();
        const end = open ? inner.getBoundingClientRect().height : 0;
        const finish = () => {
          if (disposed) return;
          el.style.height = open ? "auto" : "0px"; animation = null;
          retained.value = open;
          if (settledOpen !== open) { settledOpen = open; if (open) emit("after-open"); else emit("after-close"); }
        };
        if (reduced.value || start === end) { finish(); return; }
        el.style.height = end + "px";
        const transition = el.animate([{ height: start + "px" }, { height: end + "px" }], {
          duration: tokens.motion.collapse, easing: tokens.motion.easeOut,
        });
        animation = transition;
        transition.onfinish = finish;
      };
      if (open) retained.value = true;
      animate(wasOpen === open && !animation && interrupted === null ? lastHeight : undefined);
      const observer = new ResizeObserver(() => {
        const height = inner.getBoundingClientRect().height;
        if (open && height !== lastHeight) animate(animation ? undefined : lastHeight);
        lastHeight = height;
      });
      observer.observe(inner);
      dispose = () => {
        disposed = true; observer.disconnect();
        if (animation) {
          const height = el.getBoundingClientRect().height;
          interrupted = height;
          animation.cancel(); animation = null; el.style.height = height + "px";
        }
      };
    };
    onMounted(run);
    watch([() => props.open, reduced, present], run, { flush: "post" });
    onBeforeUnmount(() => dispose?.());
    return () => present() ? (
      <div id={props.id} ref={root} class="kjun-motion-collapse" inert={!props.open} aria-hidden={!props.open || undefined}>
        <div ref={body}>{slots.default?.()}</div>
      </div>
    ) : props.id ? <div key="closed" id={props.id} hidden /> : null;
  },
});
