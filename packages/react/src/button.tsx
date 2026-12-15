import { useLongPress } from "./long-press";
import { typeStyle } from "./typography";
import { KjunSpinnerGlyph } from "./spinner-glyph";
import { TopNavigationContext } from "./top-navigation-context";
import { CardActionsContext } from "./card-actions-context";
import { useActionPill, useActionSize } from "../../../shared/package-runtime/action-size";
import { tokens,type ButtonSize,type ButtonVariant } from "@kjun-ui/tokens";
import { useIcon } from "../../../shared/package-runtime/icon-context";
import { useMinimumLoading } from "../../../shared/package-runtime/minimum-loading";
import {
createElement,
useContext,
forwardRef,
type ButtonHTMLAttributes,
type ReactNode,
type SVGProps,
} from "react";
export { useMinimumLoading };
export interface KjunIconProps extends SVGProps<SVGSVGElement> {
  name: string;
  size?: number | string;
  spin?: boolean;
  filled?: boolean;
  /** Names an icon that carries meaning on its own; screen readers then read it as an image. Without it the icon is decorative and hidden. */
  ariaLabel?: string;
}
export function KjunIcon({
  name,
  size = "1em",
  spin = false,
  filled = false,
  ariaLabel,
  className = "",
  ...props
}: KjunIconProps) {
  const { nodes, filled: renderFilled } = useIcon(name, filled);
  // ariaLabel, or the aria-label attribute it stands for, makes the icon an image; otherwise it is hidden.
  const label = ariaLabel ?? props["aria-label"];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={renderFilled ? "currentColor" : "none"}
      stroke={renderFilled ? "none" : "currentColor"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      className={"kjun-icon " + (spin ? "kjun-spin " : "") + className}
      {...props}
      aria-label={label}
    >
      {nodes.map(([tag, attrs], i) => createElement(tag, { ...attrs, key: i }))}
    </svg>
  );
}
export interface KjunButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "size" | "prefix"> {
  /** Hold for 500ms, right click or press Shift+Enter for a secondary action. */
  onLongPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** "circle" makes a button round: as wide as its height with a full radius. It takes an icon alone or a short label alone
   * (one or two characters, such as a day number); a label with an icon keeps its width. "pill" rounds a button with a label
   * fully and keeps its width, for a button inside a rounded bar. */
  shape?: "default" | "circle" | "pill";
  loading?: boolean;
  block?: boolean;
  /** Long labels wrap: the size's height becomes a minimum and the button grows instead of overflowing. */
  wrap?: boolean;
  prefixIcon?: string;
  suffixIcon?: string;
  /** A node in the icon's place (a brand logo, a small avatar), fitted to the size's icon box. Wins over prefixIcon. */
  prefix?: ReactNode;
  /** A node in the suffix icon's place, fitted to the size's icon box. Wins over suffixIcon. */
  suffix?: ReactNode;
  prefixIconFilled?: boolean;
  suffixIconFilled?: boolean;
  ariaLabel?: string;
  spinOnLoading?: boolean;
  /** For link and text actions inside running text: the action takes the paragraph's font size and line height and
   * flows on its line. Other variants ignore it. */
  inline?: boolean;
}
const roundLabelStyle = { display: "block", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" } as const;
export const KjunButton = forwardRef<HTMLButtonElement, KjunButtonProps>(
  function KjunButton(
    props,
    ref
  ) {
    const {
      variant = "primary",
      shape = "default",
      size: declaredSize = "md",
      loading = false,
      disabled = false,
      block = false,
      prefixIcon: prefixName,
      suffixIcon: suffixName,
      prefix,
      suffix,
      prefixIconFilled,
      suffixIconFilled,
      ariaLabel,
      spinOnLoading,
      children,
      className = "",
      style,
      onClick,
      onLongPress,
      type = "button",
      wrap: ownWrap = false,
      inline: ownInline = false,
      ...rest
    } = props;
    // Card header actions wrap long labels, like a button given wrap.
    const wrap = useContext(CardActionsContext) || ownWrap;
    const size = useActionSize(props.size, declaredSize), pill = useActionPill(shape);
    const busy = useMinimumLoading(loading);
    const hold = useLongPress(disabled || busy ? undefined : onLongPress, ref);
    const hasContent =
      children !== undefined &&
      children !== null &&
      children !== "" &&
      children !== false;
    const prefixNode = prefix != null && prefix !== false, suffixNode = suffix != null && suffix !== false;
    // Either form of a side item takes the icon's place, inset and loading rules.
    const prefixIcon = prefixNode || !!prefixName, suffixIcon = suffixNode || !!suffixName;
    const iconOnly = !hasContent && !!(prefixIcon || suffixIcon || busy);
    // A circle with a short label alone (a day number, a count) is a round button as wide as its height: no label minimum or inset.
    // link and text actions are a bare line of text: no height, inset or radius of their own.
    const textual = variant === "link" || variant === "text", inline = textual && ownInline;
    const roundLabel = shape === "circle" && hasContent && !prefixIcon && !suffixIcon && !block && !textual;
    const navigation = useContext(TopNavigationContext);
    const height = Math.max(tokens.button.heights[size], navigation?.controlSize ?? 0);
    const iconSize = navigation?.iconSize ?? tokens.button.iconSizes[size];
    const contentHeight = Math.max(hasContent ? tokens.button.typography[size].lineHeightPx : 0,
      prefixIcon || suffixIcon || (!hasContent && busy) ? iconSize : 0);
    const spinPrefix =
      busy && !prefixNode && !!prefixName && (spinOnLoading ?? prefixName === "refresh");
    const before = prefixIcon && !(busy && !spinPrefix);
    // Only a hidden suffix sets its own opacity, so the disabled rule in the stylesheet can dim the node.
    const media = (node: ReactNode, hidden = false) =>
      <span className="kjun-button-media" style={{ width: iconSize, height: iconSize, ...(hidden ? { opacity: 0 } : {}) }}>{node}</span>;
    const loader = <KjunSpinnerGlyph size={iconSize} />;
    const overlayLoading = busy && !prefixIcon && !suffixIcon;
    // Icon glyphs carry their own side bearing, so the icon side takes a tighter inset.
    const paddingX = tokens.button.paddingX[size];
    const iconSide = tokens.button.iconSidePaddingX[size];
    return (
      <button
        {...rest}
        {...hold}
        type={type}
        className={"kjun-button " + className}
        data-variant={variant}
        data-size={size}
        data-disabled={disabled}
        data-wrap={wrap || undefined}
        data-inline={inline || undefined}
        aria-label={ariaLabel || rest["aria-label"]}
        // A loading button stays focusable (a keyboard user keeps their place) and refuses presses itself.
        disabled={disabled}
        aria-disabled={(busy && !disabled) || rest["aria-disabled"] || undefined}
        aria-busy={busy || undefined}
        style={{
          height,
          minHeight: height,
          width: block ? "100%" : iconOnly || shape === "circle" ? height : undefined,
          // A width set by the caller (fixed square controls) wins over the label minimum.
          minWidth: hasContent && !block && !roundLabel && style?.width == null ? tokens.button.minWidths[size] : undefined,
          padding: iconOnly || roundLabel ? 0 : `0 ${suffixIcon ? iconSide : paddingX}px 0 ${prefixIcon ? iconSide : paddingX}px`,
          // An inline action keeps only the button weight; size and line height come from the paragraph.
          ...(inline ? { fontWeight: tokens.button.typography[size].fontWeight } : typeStyle(tokens.button.typography[size])),
          borderRadius: pill ? tokens.shape.pill : tokens.button.radii[size],
          gap: hasContent ? tokens.button.contentGaps[size] : 0,
          ...((navigation || wrap) && !roundLabel ? {
            height: 'auto', maxWidth: '100%',
            paddingBlock: Math.max(0, (height - contentHeight) / 2),
          } : {}),
          ...(textual ? { height: "auto", minHeight: 0, minWidth: undefined, width: undefined, padding: 0, borderRadius: 0 } : {}),
          ...style,
        }}
        onClick={(e) => {
          // While loading the click does nothing, a submit button included. It still bubbles, like any click.
          if (busy) { e.preventDefault(); return; }
          if (!disabled) onClick?.(e);
        }}
      >
        {busy && prefixIcon && !spinPrefix && loader}
        {before && (prefixNode ? media(prefix) : (
          <KjunIcon
            name={prefixName!}
            filled={!busy && prefixIconFilled}
            spin={busy}
            size={iconSize}
          />
        ))}
        {/* A round label too long for the circle shortens to an ellipsis inside it, as on Native. */}
        <span className="kjun-button-label" style={{ opacity: overlayLoading ? 0 : 1, ...(roundLabel ? roundLabelStyle : {}) }}>{children}</span>
        {suffixIcon && (busy && !prefixIcon ? loader : suffixNode ? media(suffix, busy && prefixIcon) : (
          <KjunIcon
            name={suffixName!}
            filled={!busy && suffixIconFilled}
            style={{ opacity: busy && prefixIcon ? 0 : 1 }}
            size={iconSize}
          />
        ))}
        {overlayLoading && <span className="kjun-button-loader" aria-hidden="true">
          {loader}
        </span>}
      </button>
    );
  }
);
