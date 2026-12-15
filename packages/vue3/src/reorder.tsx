import { computed, ref, type ExtractPublicPropTypes, type PropType, type SlotsType, type VNodeChild } from "vue";
import { defineComponent } from "./runtime/component";
import { useKjunMessages } from "./runtime/messages";
import { useKjunId } from "./input";
import { KjunStack, type StackGap } from "./layout-primitives";
import { renderReorderControls, useReorder, type KjunListReorderControls } from "./reorder-controls";
import { reorderBlocks, reorderDuplicates, type ReorderKey, type ReorderMove } from "../../../shared/package-runtime/reorder";

export type KjunReorderKey = ReorderKey;
export type KjunReorderMove = ReorderMove;
export type KjunReorderControls = KjunListReorderControls;
export interface KjunReorderItem {
  value: ReorderKey;
  index: number;
  /** With controlsPlacement="custom", render once using <component :is="moveControls" />. */
  moveControls: VNodeChild;
}
const reorderProps = {
  order: { type: Array as PropType<readonly ReorderKey[]>, required: true },
  controls: { type: String as PropType<KjunReorderControls>, default: "both" },
  handlePress: { type: String as PropType<"menu">, default: undefined },
  fixedValues: { type: Array as PropType<readonly ReorderKey[]>, default: undefined },
  controlsPlacement: { type: String as PropType<"end" | "custom">, default: "end" },
  gap: { type: String as PropType<StackGap>, default: "md" },
  itemLabel: { type: Function as PropType<(value: ReorderKey, index: number) => string>, default: undefined },
  disabled: { type: Boolean, default: false },
  disabledText: { type: String, default: undefined },
  ariaLabel: { type: String, default: undefined },
} as const;
export type KjunReorderProps = ExtractPublicPropTypes<typeof reorderProps>;

/** v-model:order controls the blocks. Only the controls move them, never a press on the content. */
export const KjunReorder = defineComponent({
  name: "KjunReorder",
  props: reorderProps,
  emits: { "update:order": (_order: ReorderKey[]) => true, reorder: (_move: ReorderMove) => true },
  slots: Object as SlotsType<{ item: (item: KjunReorderItem) => VNodeChild }>,
  setup(props, { slots, emit }) {
    const list = ref<HTMLElement | null>(null), id = useKjunId("kjun-reorder-"), messages = useKjunMessages();
    const fixed = computed(() => props.fixedValues && new Set(props.fixedValues));
    const disabled = computed(() => props.disabled || reorderDuplicates(props.order));
    const note = () => disabled.value && props.disabledText ? id : undefined;
    const { context, said } = useReorder({
      reorderable: () => true, order: () => props.order, fixed: () => fixed.value, disabled: () => disabled.value, controls: () => props.controls,
      noteId: note, list: () => list.value, selector: "[data-reorder-index]", owner: ".kjun-reorder", confirmButtons: true, isolateContent: true,
      onOrderChange: order => emit("update:order", order), onReorder: move => emit("reorder", move),
    });
    return () => {
      const custom = props.controlsPlacement === "custom", scope = context.value!;
      return <div ref={list} class="kjun-reorder">
        <KjunStack as="ul" gap={props.gap} aria-label={props.ariaLabel}>
          {{ default: () => reorderBlocks(props.order, props.itemLabel, fixed.value).map(({ key, value, index, name, place }) => {
            const moves = renderReorderControls(scope, place, value, name, messages.value, props.handlePress === "menu");
            return <li key={key} class="kjun-reorder-item" data-reordering={scope.grabbed === value || undefined}>
              <div class="kjun-reorder-body">{slots.item({ value, index, moveControls: custom ? moves : null })}</div>
              {!custom && moves}
            </li>;
          }) }}
        </KjunStack>
        {note() && <div class="kjun-list-footer" id={id}>{props.disabledText}</div>}
        <span class="kjun-sr-only" role="status">{said.value}</span>
      </div>;
    };
  },
});
