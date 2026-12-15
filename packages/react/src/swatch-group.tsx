import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { tokens } from "@kjun-ui/tokens";
import { bindRadioKeyboard } from "../../../shared/package-runtime/radio-keyboard";
import { observeSwatchColumns } from "../../../shared/package-runtime/swatch-group-web";
import { swatchAddVariant, swatchColumnBasis, swatchContent, swatchInk, swatchShape, swatchSize, type SwatchAddVariant, type SwatchOption, type SwatchShape, type SwatchSize } from "../../../shared/package-runtime/swatch-group";
import { KjunIcon, type KjunIconProps } from "./button";

type KjunIconName = KjunIconProps["name"];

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
  id?: string;
  className?: string;
  style?: CSSProperties;
}

export function KjunSwatchGroup({
  options, value, defaultValue = null, onValueChange, ariaLabel, size: declaredSize, shape, columns,
  disabled = false, add, id, className, style,
}: KjunSwatchGroupProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selected = value === undefined ? internalValue : value;
  const size = swatchSize(declaredSize);
  const iconSize = tokens.extensions.swatchGroup.iconSize[size];
  const grid = swatchColumnBasis(columns) !== undefined;
  const group = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (group.current) return bindRadioKeyboard(group.current, { recoverRemovedButton: true });
  }, []);
  useLayoutEffect(() => {
    if (group.current) return observeSwatchColumns(group.current, columns, size);
  }, [columns, size]);

  const pick = (option: KjunSwatchOption) => {
    if (disabled || option.disabled || selected === option.value) return;
    if (value === undefined) setInternalValue(option.value);
    onValueChange?.(option.value);
  };

  return (
    <div ref={group} id={id} className={className ? `kjun-swatch-group ${className}` : "kjun-swatch-group"}
      role="radiogroup" aria-label={ariaLabel} aria-disabled={disabled || undefined}
      data-size={size} data-shape={swatchShape(shape) === "square" ? "square" : undefined} data-columns={grid ? "" : undefined}
      style={grid ? { ...style, "--_kjun-swatch-columns": columns } as CSSProperties : style}>
      {options.map(option => {
        const checked = selected === option.value;
        const content = swatchContent(option, checked);
        const icon = content === "icon" ? option.icon : content === "check" ? "check" : undefined;
        return (
          <button key={option.value} type="button" className="kjun-swatch" role="radio" aria-checked={checked}
            aria-label={option.label} title={option.label} data-content={content} data-ink={swatchInk(option)}
            data-color={option.color ? "" : undefined}
            style={option.color ? { "--_kjun-swatch-color": option.color } as CSSProperties : undefined}
            disabled={disabled || option.disabled} onClick={() => pick(option)}>
            {icon && <KjunIcon name={icon} size={iconSize} />}
            {content === "text" && <span className="kjun-swatch-text">{option.text}</span>}
            {content === "image" && <img className="kjun-swatch-image" src={option.image} alt="" draggable={false} />}
          </button>
        );
      })}
      {add && (
        <button type="button" className="kjun-swatch-add" data-variant={swatchAddVariant(add.variant) === "filled" ? "filled" : undefined} aria-label={add.label} aria-expanded={add.expanded}
          aria-controls={add.controls} disabled={disabled} onClick={add.onPress}>
          <KjunIcon name={add.icon ?? "plus"} size={iconSize} />
        </button>
      )}
    </div>
  );
}
