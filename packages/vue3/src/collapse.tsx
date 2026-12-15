import { onBeforeUnmount, onMounted, ref, watch, type ExtractPublicPropTypes, type SlotsType, type VNodeChild } from "vue";
import { defineComponent } from "./runtime/component";
import { createCollapseMotion } from "../../../shared/package-runtime/collapse-motion";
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
    const phase = ref<"initial" | "visible" | "closed">(props.open ? "visible" : "initial");
    const root = ref<HTMLElement | null>(null), body = ref<HTMLElement | null>(null);
    const motion = createCollapseMotion(props.open);
    let dispose: (() => void) | undefined, settledOpen = props.open;
    watch(() => props.open, open => { if (open) phase.value = "visible"; });
    const visible = () => props.open || phase.value === "visible";
    const present = () => visible() || (props.keepMounted && phase.value === "closed");
    const run = () => {
      dispose?.();
      dispose = undefined;
      const open = props.open;
      if (!visible() || !root.value || !body.value) return;
      dispose = motion(root.value, body.value, open, reduced.value, () => {
        if (!open) phase.value = "closed";
        if (settledOpen === open) return;
        settledOpen = open;
        if (open) emit("after-open"); else emit("after-close");
      });
    };
    onMounted(run);
    watch([() => props.open, reduced, visible], run, { flush: "post" });
    onBeforeUnmount(() => dispose?.());
    return () => present() ? (
      <div id={props.id} ref={root} class="kjun-motion-collapse" hidden={!visible()} inert={!props.open} aria-hidden={!props.open || undefined}>
        <div ref={body}>{slots.default?.()}</div>
      </div>
    ) : props.id ? <div key="closed" id={props.id} hidden /> : null;
  },
});
