import { useRef, useState, type ReactNode } from "react";
import { Platform, View, type ColorValue, type PressableProps, type ViewStyle } from "react-native";
import { tokens } from "@kjun-ui/tokens";
import { swatchColumnBasis, swatchContent, swatchInk, swatchSize, type SwatchOption, type SwatchSize } from "../../../shared/package-runtime/swatch-group";
import { AccessiblePressable, focusVisible } from "./a11y";
import { KjunIcon } from "./button";
import { useRadioKeyboard } from "./choice-accessibility";
import { KText } from "./internal";
import { useKjunStyles } from "./provider";

type KjunIconName = Parameters<typeof KjunIcon>[0]["name"];

export interface KjunSwatchOption extends SwatchOption {
  icon?: KjunIconName;
}

export interface KjunSwatchGroupProps {
  options: readonly KjunSwatchOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  ariaLabel: string;
  size?: SwatchSize;
  columns?: number;
  disabled?: boolean;
  add?: {
    label: string;
    expanded?: boolean;
    controls?: string;
    icon?: KjunIconName;
    onPress: () => void;
  };
}

const geometry = tokens.extensions.swatchGroup;
const ringOutset = geometry.ringGap + geometry.ringWidth;
const flat = { offsetX: 0, offsetY: 0, blurRadius: 0 };
const web = Platform.OS === "web";

function ringShadow(surface: ColorValue, color: ColorValue): ViewStyle["boxShadow"] {
  return [
    { ...flat, spreadDistance: geometry.ringGap, color: surface },
    { ...flat, spreadDistance: ringOutset, color },
  ];
}

type SwatchControlProps = Pick<PressableProps, "accessibilityLabel" | "accessibilityRole" | "accessibilityState" | "disabled" | "onPress"> & {
  side: number;
  controls?: string;
  style: ViewStyle;
  children?: ReactNode;
};

function SwatchControl({ side, controls, style, disabled, accessibilityRole, accessibilityState, ...props }: SwatchControlProps) {
  const { colors } = useKjunStyles();
  const [focused, setFocused] = useState(false);
  return (
    <AccessiblePressable {...props} accessibilityRole={accessibilityRole} accessibilityState={accessibilityState}
      disabled={disabled} focusRing={false} {...(web ? { "aria-controls": controls } : {})}
      onFocus={event => setFocused(focusVisible(event.currentTarget))} onBlur={() => setFocused(false)}
      style={state => {
        const hovered = accessibilityRole === "radio" && "hovered" in state && state.hovered === true;
        const ring = focused && !disabled ? colors.focusRing : accessibilityState?.checked ? colors.text
          : hovered && !disabled ? colors.borderStrong : undefined;
        const ground = web && typeof colors.surface === "string"
          ? `var(--_kjun-swatch-ground, ${colors.surface})`
          : colors.surface;
        return [
          { width: side, height: side, borderRadius: tokens.radius.radius9999, flexShrink: 0,
            alignItems: "center", justifyContent: "center", opacity: disabled ? tokens.states.opacity.disabled : undefined,
            boxShadow: ring === undefined ? undefined : ringShadow(ground, ring) },
          style,
        ];
      }} />
  );
}

export function KjunSwatchGroup({
  options, value, defaultValue = null, onValueChange, ariaLabel, size: declaredSize, columns, disabled = false, add,
}: KjunSwatchGroupProps) {
  const { colors } = useKjunStyles();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [groupWidth, setGroupWidth] = useState<number>();
  const selected = value === undefined ? internalValue : value;
  const group = useRef<View>(null);
  useRadioKeyboard(group);

  const size = swatchSize(declaredSize);
  const side = geometry.size[size];
  const iconSize = geometry.iconSize[size];
  const textSize = geometry.textSize[size];
  const columnCount = swatchColumnBasis(columns) === undefined ? undefined : columns;
  const innerWidth = groupWidth === undefined ? undefined : groupWidth - 2 * ringOutset;
  const marginHorizontal = columnCount !== undefined && innerWidth !== undefined
    ? Math.max(0, Math.floor((innerWidth / columnCount - side) / 2 * 100) / 100)
    : undefined;
  const addDisabled = disabled || (options.length > 0 && options.every(option => option.disabled));

  const pick = (option: KjunSwatchOption) => {
    if (disabled || option.disabled || selected === option.value) return;
    if (value === undefined) setInternalValue(option.value);
    onValueChange?.(option.value);
  };

  return (
    <View ref={group} accessibilityRole="radiogroup" accessibilityLabel={ariaLabel} accessibilityState={{ disabled }}
      {...(web ? { "aria-disabled": disabled || undefined } : {})}
      onLayout={event => {
        const width = event.nativeEvent.layout.width;
        setGroupWidth(Number.isFinite(width) && width > 0 ? width : undefined);
      }}
      style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", padding: ringOutset, margin: -ringOutset,
        rowGap: columnCount === undefined ? geometry.gap : geometry.rowGap,
        columnGap: columnCount === undefined ? geometry.gap : 0 }}>
      {options.map(option => {
        const checked = selected === option.value;
        const blocked = disabled || !!option.disabled;
        const content = swatchContent(option, checked);
        const icon = content === "icon" ? option.icon : content === "check" ? "check" : undefined;
        const ink = swatchInk(option);
        const color = ink === "light" ? "white" : ink === "dark" ? "black" : colors.text;
        return (
          <SwatchControl key={option.value} side={side} accessibilityRole="radio" accessibilityLabel={option.label}
            accessibilityState={{ checked, disabled: blocked }} disabled={blocked} onPress={() => pick(option)}
            style={{ marginHorizontal, backgroundColor: option.color || colors.secondary, overflow: "hidden" }}>
            {icon && <KjunIcon name={icon} size={iconSize} color={color} />}
            {content === "text" && <KText numberOfLines={1} style={{ color, fontSize: textSize, lineHeight: textSize, maxWidth: "100%", textAlign: "center" }}>{option.text}</KText>}
          </SwatchControl>
        );
      })}
      {add && (
        <SwatchControl side={side} accessibilityRole="button" accessibilityLabel={add.label}
          accessibilityState={{ expanded: add.expanded, disabled: addDisabled }} disabled={addDisabled}
          controls={add.controls} onPress={add.onPress}
          style={{ marginHorizontal, borderWidth: geometry.addBorderWidth, borderStyle: "dashed", borderColor: colors.borderStrong }}>
          <KjunIcon name={add.icon ?? "plus"} size={iconSize} color={colors.textSecondary} />
        </SwatchControl>
      )}
    </View>
  );
}
