import { useEffect, useRef, useState, type ReactNode } from "react";
import { Image, Platform, StyleSheet, View, type ColorValue, type PressableProps, type ViewStyle } from "react-native";
import { tokens } from "@kjun-ui/tokens";
import { swatchAddVariant, swatchColumnBasis, swatchColumnGap, swatchContent, swatchInk, swatchShape, swatchSize, type SwatchAddVariant, type SwatchOption, type SwatchShape, type SwatchSize } from "../../../shared/package-runtime/swatch-group";
import { AccessiblePressable, focusVisible } from "./a11y";
import { KjunIcon } from "./button";
import { useRadioKeyboard } from "./choice-accessibility";
import { ringShadow } from "./color-picker-parts";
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
  shape?: SwatchShape;
  columns?: number;
  disabled?: boolean;
  add?: {
    label: string;
    expanded?: boolean;
    controls?: string;
    icon?: KjunIconName;
    variant?: SwatchAddVariant;
    onPress: () => void;
  };
}

const geometry = tokens.extensions.swatchGroup;
const ringOutset = geometry.ringGap + geometry.ringWidth;
const web = Platform.OS === "web";

function useForcedColors() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!web || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(forced-colors: active)");
    const update = () => setActive(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return active;
}

type SwatchControlProps = Pick<PressableProps, "accessibilityLabel" | "accessibilityRole" | "accessibilityState" | "disabled" | "onPress"> & {
  side: number;
  radius: number;
  forcedColors: boolean;
  controls?: string;
  backgroundColor?: ColorValue;
  style: ViewStyle;
  children?: ReactNode;
};

function SwatchControl({ side, radius: borderRadius, forcedColors, controls, backgroundColor, style, disabled, accessibilityRole, accessibilityState, children, ...props }: SwatchControlProps) {
  const { colors } = useKjunStyles();
  const [focused, setFocused] = useState(false);
  return (
    <AccessiblePressable {...props} accessibilityRole={accessibilityRole} accessibilityState={accessibilityState}
      disabled={disabled} focusRing={forcedColors} {...(web ? { "aria-controls": controls } : {})}
      onFocus={event => setFocused(focusVisible(event.currentTarget))} onBlur={() => setFocused(false)}
      style={state => {
        const hovered = "hovered" in state && state.hovered === true;
        const ring = focused && !disabled ? colors.focusRing : accessibilityState?.checked ? colors.brand
          : hovered && !disabled ? colors.borderStrong : undefined;
        const ground = web && typeof colors.surface === "string"
          ? `var(--_kjun-swatch-ground, ${colors.surface})`
          : colors.surface;
        return [
          { width: side, height: side, borderRadius, flexShrink: 0,
            opacity: disabled ? tokens.states.opacity.disabled : state.pressed ? tokens.states.opacity.pressed : undefined,
            boxShadow: ring === undefined ? undefined : ringShadow(ground, ring) },
          style,
        ];
      }}>
      <View style={{ width: side, height: side, borderRadius, backgroundColor, overflow: "hidden",
        alignItems: "center", justifyContent: "center",
        margin: style.borderWidth ? -style.borderWidth : undefined }}>
        {children}
        {forcedColors && accessibilityState?.checked && (
          <View aria-hidden style={[StyleSheet.absoluteFill, {
            pointerEvents: "none", borderRadius, borderColor: "Highlight", borderWidth: geometry.ringWidth,
          }]} />
        )}
      </View>
    </AccessiblePressable>
  );
}

export function KjunSwatchGroup({
  options, value, defaultValue = null, onValueChange, ariaLabel, size: declaredSize, shape, columns, disabled = false, add,
}: KjunSwatchGroupProps) {
  const { colors } = useKjunStyles();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [groupWidth, setGroupWidth] = useState<number>();
  const selected = value === undefined ? internalValue : value;
  const group = useRef<View>(null);
  useRadioKeyboard(group, { recoverRemovedButton: true });
  const forcedColors = useForcedColors();

  const size = swatchSize(declaredSize);
  const side = geometry.size[size];
  const iconSize = geometry.iconSize[size];
  const textSize = geometry.textSize[size];
  const radius = swatchShape(shape) === "square" ? geometry.squareRadius[size] : tokens.radius.radius9999;
  const columnCount = swatchColumnBasis(columns) === undefined ? undefined : columns;
  const innerWidth = groupWidth === undefined ? undefined : groupWidth - 2 * ringOutset;
  const gap = swatchColumnGap(innerWidth, columnCount, side, ringOutset);
  const marginHorizontal = gap === undefined ? undefined : Math.floor(gap / 2 * 100) / 100;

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
        // Columns are laid out from the measured width; stay hidden until then so the cells do not jump.
        opacity: columnCount !== undefined && groupWidth === undefined ? 0 : undefined,
        // Rows keep the same spacing as the columns, so the grid stays square at any width.
        rowGap: marginHorizontal === undefined ? geometry.gap : 2 * marginHorizontal,
        columnGap: marginHorizontal === undefined ? geometry.gap : 0 }}>
      {options.map(option => {
        const checked = selected === option.value;
        const blocked = disabled || !!option.disabled;
        const content = swatchContent(option, checked);
        const icon = content === "icon" ? option.icon : content === "check" ? "check" : undefined;
        const ink = swatchInk(option);
        const color = ink === "light" ? "white" : ink === "dark" ? "black" : colors.text;
        return (
          <SwatchControl key={option.value} side={side} radius={radius} forcedColors={forcedColors} accessibilityRole="radio" accessibilityLabel={option.label}
            accessibilityState={{ checked, disabled: blocked }} disabled={blocked} onPress={() => pick(option)}
            backgroundColor={option.color || colors.secondary} style={{ marginHorizontal }}>
            {icon ? <KjunIcon name={icon} size={iconSize} color={color} /> : null}
            {content === "image" && <Image source={{ uri: option.image }} accessibilityIgnoresInvertColors style={{ width: side, height: side }} resizeMode="cover" />}
            {content === "text" && <KText numberOfLines={1} style={{ color, fontSize: textSize, lineHeight: textSize, maxWidth: "100%", textAlign: "center" }}>{option.text}</KText>}
          </SwatchControl>
        );
      })}
      {add && (
        <SwatchControl side={side} radius={radius} forcedColors={forcedColors} accessibilityRole="button" accessibilityLabel={add.label}
          accessibilityState={{ expanded: add.expanded, disabled }} disabled={disabled}
          controls={add.controls} onPress={add.onPress}
          backgroundColor={swatchAddVariant(add.variant) === "filled" ? colors.secondary : undefined}
          style={swatchAddVariant(add.variant) === "filled" ? { marginHorizontal }
            : { marginHorizontal, borderWidth: geometry.addBorderWidth, borderStyle: "dashed", borderColor: colors.borderStrong }}>
          <KjunIcon name={add.icon ?? "plus"} size={iconSize} color={colors.textSecondary} />
        </SwatchControl>
      )}
    </View>
  );
}
