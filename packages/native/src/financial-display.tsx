import { sparklineDash, sparklineGeometry, sparklineLabel, sparklineTone, type SparkPoint, type SparklineData } from "../../../shared/package-runtime/sparkline";
import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { tokens } from "@kjun-ui/tokens";
import { deviationText } from "../../../shared/package-runtime/signed-number";
import { typeStyle } from "./typography";
import { useId,type ReactNode } from "react";
import {
View,
type ColorValue,
type StyleProp,
type ViewStyle
} from "react-native";
import Svg,{
Circle,
Defs,
Line,
Path,
LinearGradient,
Polygon,
Polyline,
Rect,
Stop,
} from "react-native-svg";
import { KjunIcon } from "./button";
import { AccessiblePressable } from "./a11y";
import { KjunTooltip } from "./popover";
import { KjunBadge, type DisplaySize, type KjunBadgeProps } from "./display";
import { executionStatusBadge, type KjunExecutionIndicator, type KjunExecutionStates, type KjunExecutionStatus } from "../../../shared/package-runtime/execution-status";
import { KText,content,domainColor } from "./internal";
import { signedText } from "./number-display";
import { useKjunStyles } from "./provider";
import { ProgressMarker } from "./progress";
import { progressMarker } from "../../../shared/package-runtime/progress-marker";
import { heatCell, progressCellState, type HeatCellColor, type HeatCellMode, type ProgressCellColor } from "../../../shared/package-runtime/data-cells";

// Fill strength of a non-neutral deviation step.
const deviationFill = { neutral: 1, low: tokens.states.opacity.deviationLow, medium: tokens.states.opacity.deviationMedium, strong: tokens.states.opacity.deviationStrong };
export interface KjunDeviationProps {
  value?: number | null;
  variant?: "pill" | "badge" | "text";
  signalThreshold?: number;
  decimals?: number;
  formatter?: (value: number) => string;
}
export function KjunDeviation({
  value,
  variant = "pill",
  signalThreshold = 1,
  decimals = 2,
  formatter,
}: KjunDeviationProps) {
  const m = useKjunMessages();
  const { colors, domainColors, numericFontFamily, fontFamily } = useKjunStyles(),
    shown = deviationText(value, decimals, formatter);
  if (shown === null)
    return <KText style={{ ...typeStyle("body"), color: colors.textDisabled, fontFamily: numericFontFamily || fontFamily,
      paddingHorizontal: variant === "pill" ? tokens.extensions.financial.pillPaddingX : 0 }}>—</KText>;
  const { label, direction, level, abs } = shown,
    signal = abs >= signalThreshold,
    neutral = level === "neutral",
    color = neutral
      ? colors.textSecondary
      : domainColor(domainColors, direction > 0 ? "priceUp" : "priceDown");
  // Like Web: in the badge variant every value shares the badge box and the icon slot, so a column keeps
  // its digits aligned; values below the signal threshold drop only the fill and icon.
  if (variant === "badge")
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: tokens.extensions.financial.badgeGap,
        }}
      >
        <KjunBadge variant={neutral ? "secondary" : direction > 0 ? "price-up" : "price-down"} size="sm"
          style={signal ? undefined : { backgroundColor: "transparent" }}>
          <KText style={{ ...typeStyle('controlSmall'), color, flexShrink: 1, minWidth: 0,
            fontFamily: numericFontFamily || fontFamily, fontVariant: ["tabular-nums"] }}>{signedText(label)}</KText>
        </KjunBadge>
        {!signal && <View style={{ width: tokens.extensions.financial.warningIconSize, flexShrink: 0 }} />}
        {signal && (<>
        {/* Like Web: a 24px focusable tooltip target around the 12px icon; negative margins keep the layout.
            The outer View centres it in the row, since the tooltip wrapper hugs its trigger from the top. */}
        <View style={{ alignSelf: "center" }}>
        <KjunTooltip content={m.deviationWarning(signalThreshold)}>
          <AccessiblePressable
            accessibilityRole="image"
            accessibilityLabel={m.arbitrage}
            focusRingInset
            focusRingRadius={tokens.radius.radius4}
            style={{
              width: tokens.extensions.financial.warningTargetSize,
              height: tokens.extensions.financial.warningTargetSize,
              margin: (tokens.extensions.financial.warningIconSize - tokens.extensions.financial.warningTargetSize) / 2,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <KjunIcon name="alert-triangle" size={tokens.extensions.financial.warningIconSize} color={colors.warning} />
          </AccessiblePressable>
        </KjunTooltip>
        </View>
        </>)}
      </View>
    );
  return (
    <View
      style={{
        alignSelf: "flex-start",
        position: "relative",
        borderRadius: tokens.extensions.financial.cellRadius,
        paddingVertical: variant === "pill" ? tokens.extensions.financial.pillPaddingY : 0,
        paddingHorizontal: variant === "pill" ? tokens.extensions.financial.pillPaddingX : 0,
      }}
    >
      {variant === "pill" && (
        <View
         
          style={{ pointerEvents: "none",
            position: "absolute",
            inset: 0,
            borderRadius: tokens.extensions.financial.cellRadius,
            backgroundColor: neutral ? colors.secondary : color,
            opacity: deviationFill[level],
          }}
        />
      )}
      <KText
        style={{
          color,
          fontFamily: numericFontFamily || fontFamily,
          fontVariant: ["tabular-nums"],
          ...typeStyle('body'),
          // Like Web: control weight, stronger once the deviation reaches 1%.
          fontWeight: level === "strong" ? typeStyle("numberLg").fontWeight : typeStyle("control").fontWeight,
        }}
      >
        {signedText(label)}
      </KText>
    </View>
  );
}
export interface KjunHeatmapCellProps {
  /** null or a number that is not finite shows a dash on no fill. */
  value?: number | null;
  min?: number;
  max?: number;
  /** Where diverging and price cells change side (default the middle of min and max). Both sides share one scale. */
  center?: number;
  mode?: HeatCellMode;
  color?: HeatCellColor;
  children?: ReactNode;
}
export function KjunHeatmapCell({
  value = 0,
  min = 0,
  max = 1,
  center,
  mode = "diverging",
  color = "brand",
  children,
}: KjunHeatmapCellProps) {
  const { colors, domainColors, numericFontFamily, fontFamily } = useKjunStyles(),
    cell = heatCell(value, min, max, mode, color, center),
    numeric = { fontFamily: numericFontFamily || fontFamily, fontVariant: ["tabular-nums" as const] };
  const box = {
    position: "relative" as const,
    alignSelf: "flex-start" as const,
    paddingVertical: tokens.extensions.financial.pillPaddingY,
    paddingHorizontal: tokens.extensions.financial.pillPaddingX,
    borderRadius: tokens.extensions.financial.cellRadius,
  };
  // The fill is a layer behind the text, as on Web and for a present value.
  const layer = (backgroundColor: ColorValue, opacity?: number) => (
    <View style={{ pointerEvents: "none", position: "absolute", inset: 0, borderRadius: tokens.extensions.financial.cellRadius, backgroundColor, opacity }} />
  );
  // Like Web: a missing value keeps the neutral fill, so a grid keeps its rhythm, and shows a dash.
  if (cell.missing) return <View style={box}>{layer(colors.secondary)}<KText style={{ ...numeric, color: colors.textDisabled }}>—</KText></View>;
  const background = cell.role === "price-up" ? domainColor(domainColors, "priceUp")
    : cell.role === "price-down" ? domainColor(domainColors, "priceDown") : colors[cell.role];
  return (
    <View style={box}>
      {/* A cell at the centre keeps its shape on the neutral fill; any other value starts from a visible minimum. */}
      {layer(cell.magnitude ? background : colors.secondary, cell.opacity)}
      {content(children ?? value, numeric, signedText)}
    </View>
  );
}
export interface KjunProgressCellProps {
  value?: number;
  max?: number;
  showLabel?: boolean;
  /** "custom" (or customColor alone) takes customColor; without one "custom" falls back to the auto colours. */
  color?: ProgressCellColor;
  customColor?: ColorValue;
  height?: number;
  /** Shown and read in place of the rounded percent, e.g. "12/20건"; the bar's length still comes from value and max. */
  valueText?: string;
  /** The bar's name for screen readers, e.g. the row's name ("A팀 진척"). */
  ariaLabel?: string;
  /** A reference point across the bar on the value's own scale (0 to max), such as today's share of a budget. */
  marker?: number;
  /** Read by screen readers as the bar's hint, e.g. "오늘 기준 53%". */
  markerLabel?: string;
}
export function KjunProgressCell({
  value = 0,
  max = 100,
  showLabel = true,
  color = "auto",
  customColor,
  height = tokens.extensions.financial.progressHeight,
  valueText,
  ariaLabel,
  marker,
  markerLabel,
}: KjunProgressCellProps) {
  const mark = progressMarker(marker, max);
  const { colors, numericFontFamily, fontFamily } = useKjunStyles(),
    { percent, rounded, role, custom } = progressCellState(value, max, color, customColor);
  return (
    // One progressbar with its value, so screen readers hear it also without the visible label.
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={ariaLabel}
      accessibilityValue={{ min: 0, max: 100, now: rounded, ...(valueText ? { text: valueText } : {}) }}
      accessibilityHint={mark != null ? markerLabel : undefined}
      // Like KjunProgress: RN Web drops accessibilityValue, so the value also goes out as aria-*.
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={rounded}
      aria-valuetext={valueText}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: tokens.extensions.financial.progressGap,
        minWidth: tokens.extensions.financial.progressMinimumWidth,
      }}
    >
      <View style={{ flex: 1 }}>
      <View
        style={{
          height,
          backgroundColor: colors.tertiary,
          borderRadius: tokens.extensions.financial.progressRadius,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${percent}%`,
            height: "100%",
            borderRadius: tokens.extensions.financial.progressRadius,
            backgroundColor: custom ?? colors[role as keyof typeof colors],
          }}
        />
      </View>
      {mark != null && <ProgressMarker percent={mark} />}
      </View>
      {showLabel && (
        <KText
          style={{
            ...typeStyle('caption'),
            color: colors.textSecondary,
            minWidth: tokens.extensions.financial.progressLabelWidth,
            // Like Web: the value sits beside its bar, end-aligned so a column's digits line up; the minimum width keeps every bar the same length.
            textAlign: "right",
            fontFamily: numericFontFamily || fontFamily,
            fontVariant: ["tabular-nums"],
          }}
        >
          {valueText ?? rounded + "%"}
        </KText>
      )}
    </View>
  );
}
export interface KjunCollectionMarkProps {
  kind: "favorite" | "interest";
  active?: boolean;
  size?: "sm" | "md" | "lg";
  /** What an active mark says to a screen reader (default "즐겨찾기" or "관심"). An inactive mark stays hidden. */
  label?: string;
}
export function KjunCollectionMark({
  kind,
  active = false,
  size = "md",
  label,
}: KjunCollectionMarkProps) {
  const m = useKjunMessages();
  const { colors, domainColors } = useKjunStyles();
  // Like Web: the heart draws one icon step larger within the same box to match the star optically.
  const box = tokens.extensions.financial.markSizes[size],
    glyph = kind === "interest" ? tokens.extensions.financial.heartMarkSizes[size] : box;
  return (
    <View style={{ width: box, height: box, alignItems: "center", justifyContent: "center", overflow: "visible" }}>
      <KjunIcon
        name={kind === "favorite" ? "star" : "heart"}
        filled={active}
        size={glyph}
        ariaLabel={active ? label || (kind === "favorite" ? m.favoriteMark : m.interestMark) : undefined}
        color={active ? domainColor(domainColors, kind) : colors.textTertiary}
      />
    </View>
  );
}
export interface KjunExecutionStatusBadgeProps extends Omit<KjunBadgeProps, "variant" | "dot" | "count" | "max" | "label" | "children"> {
  /** A built-in status (queued … failed) or one of the app's own in states; unknown ones read "unknown", none reads "no runs yet". */
  status?: KjunExecutionStatus | (string & {}) | null;
  /** Words drawn instead of the status's own. */
  label?: string;
  /** The app's own states, or changes to built-in ones: tone, words and dot. */
  states?: KjunExecutionStates;
  /** Which states carry the dot: "running" (default), "active" (starting, running, stopping) or "all". */
  indicator?: KjunExecutionIndicator;
}
export function KjunExecutionStatusBadge({
  status,
  label,
  states,
  indicator,
  size = "md",
  ...props
}: KjunExecutionStatusBadgeProps) {
  const m = useKjunMessages();
  const badge = executionStatusBadge({ status, label, states, indicator }, m);
  return <KjunBadge {...props} variant={badge.variant} size={size} dot={badge.dot}>{badge.text}</KjunBadge>;
}
export interface KjunSparklineProps {
  /** Values in time order. null, undefined and non-finite numbers are gaps: the line breaks there. */
  data?: SparklineData;
  width?: number;
  height?: number;
  color?: ColorValue;
  semantic?: "price" | "status";
  /** "line" (default) draws the trend; "bar" draws each value as a bar from the baseline (or zero), values below it hanging down; the last bar takes the direction color and the others stay quiet. */
  variant?: "line" | "bar";
  fill?: boolean;
  strokeWidth?: number;
  stretch?: boolean;
  /** Reference value (a previous close): a dotted line, the direction color and the area are measured from it. */
  baseline?: number;
  /** Fixed vertical range, so small moves stay small and rows share one scale. */
  min?: number;
  max?: number;
  /** Marks the last value with a dot (line variant; default true). */
  endDot?: boolean;
  /** Names the chart for screen readers; without it the chart is decorative. With no data, the no-data message follows it. */
  ariaLabel?: string;
  style?: StyleProp<ViewStyle>;
}
export function KjunSparkline({
  data = [],
  width = tokens.extensions.financial.sparklineWidth,
  height = tokens.extensions.financial.sparklineHeight,
  color,
  semantic = "price",
  variant = "line",
  fill = true,
  strokeWidth = tokens.extensions.financial.sparklineStrokeWidth,
  stretch = false,
  baseline,
  min,
  max,
  endDot = true,
  ariaLabel,
  style,
}: KjunSparklineProps) {
  const m = useKjunMessages(), { colors, domainColors } = useKjunStyles(), id = "kjun-" + useId().replace(/:/g, ""), spec = tokens.extensions.financial;
  const g = sparklineGeometry(data, { width, height, strokeWidth, variant, baseline, min, max, endDot });
  const tone = sparklineTone(g.direction, semantic);
  const line = color || (tone === "price-up" ? domainColor(domainColors, "priceUp") : tone === "price-down" ? domainColor(domainColors, "priceDown")
    : { "text-tertiary": colors.textTertiary, success: colors.success, danger: colors.danger }[tone]);
  const dash = sparklineDash(), scale = stretch ? "non-scaling-stroke" : undefined, label = sparklineLabel(ariaLabel, g.empty, m.noData);
  const dot = (p: SparkPoint, size: number, key?: number) => stretch
    ? <Path key={key} d={`M${p.x} ${p.y}h0`} stroke={line} strokeWidth={size} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    : <Circle key={key} cx={p.x} cy={p.y} r={size / 2} fill={line} />;
  // Like Web: an empty series is a quiet dotted line; bars grow from the baseline or zero; stretched dots stay round and stretched bars square.
  return (
    <Svg width={stretch ? "100%" : width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio={stretch ? "none" : "xMidYMid meet"}
      accessibilityRole={label ? "image" : undefined} accessibilityLabel={label} accessible={!!label} style={style}>
      {g.empty && <Line x1={0} x2={width} y1={height / 2} y2={height / 2} stroke={colors.border} strokeWidth={strokeWidth} strokeDasharray={dash} strokeLinecap="round" vectorEffect={scale} />}
      {g.bars.map((bar, i) => <Rect key={i} x={bar.x} y={bar.y} width={bar.width} height={bar.height} rx={stretch ? 0 : Math.min(spec.sparklineBarGap, bar.width / 2)} fill={bar.last ? line : colors.border} />)}
      {fill && g.areas.length > 0 && <>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={line} stopOpacity={tokens.states.opacity.sparklineFill} />
            <Stop offset="100%" stopColor={line} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {g.areas.map((area, i) => <Polygon key={i} points={area} fill={`url(#${id})`} />)}
      </>}
      {g.baselineY != null && <Line x1={0} x2={width} y1={g.baselineY} y2={g.baselineY} stroke={colors.borderStrong} strokeWidth={spec.sparklineBaselineWidth} strokeDasharray={dash} vectorEffect={scale} />}
      {g.segments.map((run, i) => run.length > 1
        ? <Polyline key={i} points={run.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={line} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" vectorEffect={scale} />
        : dot(run[0], spec.sparklineLoneDotSize, i))}
      {endDot && g.end && g.segments.some((run) => run.length > 1) && dot(g.end, spec.sparklineDotSize)}
    </Svg>
  );
}
