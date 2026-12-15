import { computed, createVNode, mergeProps, ref, watchEffect, type ExtractPublicPropTypes, type PropType } from "vue";
import { tokens } from "@kjun-ui/tokens";
import { bindRadioKeyboard } from "../../../shared/package-runtime/radio-keyboard";
import { observeSwatchColumns } from "../../../shared/package-runtime/swatch-group-web";
import { swatchAddVariant, swatchColumnBasis, swatchContent, swatchInk, swatchShape, swatchSize, type SwatchAddVariant, type SwatchOption, type SwatchShape, type SwatchSize } from "../../../shared/package-runtime/swatch-group";
import { KjunIcon, type KjunIconProps } from "./button";
import { defineComponent } from "./runtime/component";

type KjunIconName = KjunIconProps["name"];

export interface KjunSwatchOption extends SwatchOption {
  icon?: KjunIconName;
}

const kjunSwatchGroupProps = {
  options: { type: Array as PropType<readonly KjunSwatchOption[]>, required: true },
  modelValue: { type: String as PropType<string | null>, default: undefined },
  defaultValue: { type: String as PropType<string | null>, default: null },
  ariaLabel: { type: String, required: true },
  size: { type: String as PropType<SwatchSize>, default: "md" },
  shape: { type: String as PropType<SwatchShape>, default: "circle" },
  columns: { type: [Number, String] as PropType<number | string>, default: undefined },
  disabled: { type: Boolean, default: false },
  add: {
    type: Object as PropType<{ label: string; expanded?: boolean; controls?: string; icon?: KjunIconName; variant?: SwatchAddVariant }>,
    default: undefined,
  },
} as const;

export type KjunSwatchGroupProps = ExtractPublicPropTypes<typeof kjunSwatchGroupProps>;

export const KjunSwatchGroup = defineComponent({
  name: "KjunSwatchGroup",
  inheritAttrs: false,
  props: kjunSwatchGroupProps,
  emits: { "update:modelValue": (_value: string) => true, add: () => true },
  setup(props, { attrs, emit }) {
    const group = ref<HTMLDivElement | null>(null);
    watchEffect(onCleanup => {
      if (group.value) onCleanup(bindRadioKeyboard(group.value, { recoverRemovedButton: true }));
    }, { flush: "post" });
    const columnCount = computed(() => typeof props.columns === "string" ? Number(props.columns) : props.columns);
    watchEffect(onCleanup => {
      const cleanup = group.value && observeSwatchColumns(group.value, columnCount.value, swatchSize(props.size));
      if (cleanup) onCleanup(cleanup);
    }, { flush: "post" });

    const internalValue = ref(props.defaultValue);
    const selected = computed(() => props.modelValue === undefined ? internalValue.value : props.modelValue);
    const pick = (option: KjunSwatchOption) => {
      if (props.disabled || option.disabled || selected.value === option.value) return;
      if (props.modelValue === undefined) internalValue.value = option.value;
      emit("update:modelValue", option.value);
    };

    return () => {
      const { options, disabled, add } = props;
      const size = swatchSize(props.size);
      const iconSize = tokens.extensions.swatchGroup.iconSize[size];
      const columns = columnCount.value;
      const grid = swatchColumnBasis(columns) !== undefined;
      const buttons = options.map(option => {
        const checked = selected.value === option.value;
        const content = swatchContent(option, checked);
        const icon = content === "icon" ? option.icon : content === "check" ? "check" : undefined;
        const child = icon ? <KjunIcon name={icon} size={iconSize} /> :
          content === "text" ? <span class="kjun-swatch-text">{option.text}</span> :
          content === "image" ? <img class="kjun-swatch-image" src={option.image} alt="" draggable={false} /> : null;
        return createVNode("button", {
          key: option.value, type: "button", class: "kjun-swatch", role: "radio", "aria-checked": checked,
          "aria-label": option.label, title: option.label, "data-content": content, "data-ink": swatchInk(option),
          "data-color": option.color ? "" : undefined,
          ...(option.color ? { style: { "--_kjun-swatch-color": option.color } } : {}),
          disabled: disabled || option.disabled, onClick: () => pick(option),
        }, child ? [child] : null);
      });
      if (add) {
        buttons.push(
          <button type="button" class="kjun-swatch-add" data-variant={swatchAddVariant(add.variant) === "filled" ? "filled" : undefined} aria-label={add.label} aria-expanded={add.expanded}
            aria-controls={add.controls} disabled={disabled} onClick={() => { if (!disabled) emit("add"); }}>
            <KjunIcon name={add.icon ?? "plus"} size={iconSize} />
          </button>,
        );
      }
      // A flat child array keeps Vue's fragment anchors out of the radio group.
      return createVNode("div", mergeProps({ class: "kjun-swatch-group" }, attrs, {
        ref: group, role: "radiogroup", "aria-label": props.ariaLabel, "aria-disabled": disabled || undefined,
        "data-size": size, "data-shape": swatchShape(props.shape) === "square" ? "square" : undefined, "data-columns": grid ? "" : undefined,
        ...(grid ? { style: { "--_kjun-swatch-columns": columns } } : {}),
      }), buttons);
    };
  },
});
