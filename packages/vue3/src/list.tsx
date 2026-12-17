import { longPressProps, useLongPress } from "./runtime/long-press";
import { computed, inject, provide, ref, watch, watchEffect, type ExtractPublicPropTypes, type PropType, type SlotsType, type VNodeChild } from "vue";
import { spinnerGlyph } from "./spinner-glyph";
import { defineComponent } from "./runtime/component";
import { tokens, type CardRadius } from "@kjun-ui/tokens";
import { KjunIcon } from "./button";
import { KjunCollapse } from "./collapse";
import { useKjunId } from "./input";
import { hasContent, slotText } from "./runtime/slots";
import { listLeadingGeometry, type ListLeadingSize } from "../../../shared/package-runtime/list-leading";
import { warnNestedControls } from "../../../shared/package-runtime/nested-controls";
import { linkRel, listLinkProps, listRowChevron, listRowChoice, listRowCurrent, listRowEnd, listRowExpandable, listRowKind, listSectionShape, listSectionSurface, observeListHeadingActions, warnListRowProps, warnListSectionProps, warnListTrailingDescription, warnListSelection, type ListChoiceValue, type ListGroupVariant, type ListSectionSurface, type ListSectionVariant, type ListSelection, type ListSelectionMode } from "../../../shared/package-runtime/list-row";
import { kjunListShapeKey } from "./runtime/list-context";
import { kjunReorderKey, renderReorderControls, useReorder, type KjunListReorderControls, type KjunListReorderMove } from "./reorder-controls";
import { reorderPlace } from "../../../shared/package-runtime/reorder";
import { useKjunMessages } from "./runtime/messages";
import { safeLinkHref } from "../../../shared/package-runtime/external-link";
import { bindRadioKeyboard } from "../../../shared/package-runtime/radio-keyboard";
export type { ListChoiceValue, ListGroupVariant, ListSectionSurface, ListSectionVariant, ListTrailingPosition } from "../../../shared/package-runtime/list-row";
export type { ListLeadingSize } from "../../../shared/package-runtime/list-leading";
export type { KjunListReorderControls, KjunListReorderMove } from "./reorder-controls";

// The section's selection mode and, when it owns the value, that value (a single-choice list is a radiogroup). Whether
// the section is open, which changes how a row draws its icon and its choice, comes from kjunListShapeKey.
type ListRowSelection = ListSelection;
const kjunListSelectionKey = Symbol("kjunListSelection");
const noSelection: ListRowSelection = { mode: "none" };

const kjunListRowProps = {
  ...longPressProps,
  /** The row's title; the title slot takes its place. */
  title: { type: String, default: "" },
  /** Supporting text under the title; the description slot takes its place, such as a KjunText with variant "inherit" in the danger tone mixed into the line. */
  description: { type: String, default: undefined },
  /** A second line under the trailing value (trailing slot), such as the balance after a payment: the value keeps the title's
   * line and this one the first description line, in the description type and the tertiary text colour; read as part of the
   * row's description. The trailingDescription slot takes its place. Only with trailingPosition "side", outside a details section. */
  trailingDescription: { type: String, default: undefined },
  /** Icon name drawn in a 24px column (on a 40px rounded square in an open section); custom leading slot content uses a minimum 40px column and takes priority. */
  icon: { type: String, default: undefined },
  /** Leading square/icon sizes: xs 24/16, sm 32/20, md 40/24, lg 56/28. */
  leadingSize: { type: String as PropType<ListLeadingSize>, default: undefined },
  /** App-owned CSS color for the built-in icon; overrides its default/destructive color. */
  iconColor: { type: String, default: undefined },
  /** App-owned circular background color for the built-in icon; defaults leadingSize to sm. */
  iconBackground: { type: String, default: undefined },
  href: { type: String, default: undefined },
  /** Where the trailing value sits: "side" (default) is a column beside the whole text; "title" puts it on the title line, so the
   * description and children keep the full text width whatever the value's length (rows with a budget bar line up);
   * "below" gives it its own line under the title across the text width, for long values such as an address. */
  trailingPosition: { type: String as PropType<"side" | "title" | "below">, default: "side" },
  /** Where a link row opens, e.g. "_blank" for a new tab; a new tab gets rel="noopener noreferrer" unless rel is given. */
  target: { type: String, default: undefined },
  /** The link's rel; by default "noopener noreferrer" for target="_blank". */
  rel: { type: String, default: undefined },
  disabled: { type: Boolean, default: false },
  /** Draws the title in the danger role, for rows such as "Delete account". */
  destructive: { type: Boolean, default: false },
  /** The row the list leads to, such as a total or a balance: the title one weight up and the value in the large number
   * type, size and weight only. One or two per section; a details section keeps a little more room above it when it is last. */
  emphasized: { type: Boolean, default: false },
  /** Ends the row with a decorative chevron that marks it as navigation. */
  chevron: { type: Boolean, default: false },
  /** 이동 행에서 화살표와 처리 중 스피너를 끝 또는 제목 옆에 표시한다. */
  chevronPosition: { type: String as PropType<"end" | "title">, default: "end" },
  /** The item open now, such as the message shown beside its list or the settings page in view: the row takes the
   * selected fill and its link or button aria-current ("page" on a link). Not for switch or choice rows. */
  current: { type: Boolean, default: false },
  /** One choice in a single-choice list: true draws a check at the end (in an open section or a multiple-choice list, a filled mark; unchosen rows an empty one). A pressable row given it (true or false) reads as a radio. */
  selected: { type: Boolean, default: undefined },
  /** v-model:checked makes the whole row a switch: it draws one at the end and toggles on any press. */
  checked: { type: Boolean, default: undefined },
  /** The row's last press is still being handled (such as a switch saving): presses (and a link's navigation) are ignored, the row reads as busy and draws a spinner, in a switch row's thumb or in place of its mark, check or chevron. */
  busy: { type: Boolean, default: false },
  /** This row's value in a section that owns its selection (v-model on the section): it is selected when the section's value holds it. */
  value: { type: [String, Number] as PropType<ListChoiceValue>, default: undefined },
  /** Declared as a prop: a click or long press makes the row a button. */
  onClick: { type: Function as PropType<(event: MouseEvent) => void>, default: undefined },
  /** Name of a pressable or link row, e.g. with the amount a screen reader should hear. */
  ariaLabel: { type: String, default: undefined },
  /** v-model:expanded makes the row open its own content (the `expanded` slot): the row is a button and ends with a chevron that turns over when open.
   * Not with href, checked, selected or chevron. */
  expanded: { type: Boolean, default: undefined },
  /** Clamps the title (and the description) to this many lines, ending in an ellipsis. */
  titleLines: { type: Number, default: undefined },
  descriptionLines: { type: Number, default: undefined },
} as const;
export type KjunListRowProps = ExtractPublicPropTypes<typeof kjunListRowProps>;
/** Slots: title (in place of the title prop, in the title's own place and type, such as a name and a ticker in the tertiary text colour;
 * a screen reader hears its text, and without text give ariaLabel), description (in place of the description prop, in its line and type;
 * heard as the row's description), trailingDescription (in place of the prop), default (display-only content under the description), badge (after the title, centered on its first line; heard with the title), leading, trailing, actions,
 * expanded (shown under the row while expanded, outside the button, so it may hold buttons and links). Events: update:checked, update:expanded. */
export const KjunListRow = defineComponent({
  name: "KjunListRow",
  props: kjunListRowProps,
  emits: { "update:checked": (_checked: boolean) => true, "update:expanded": (_expanded: boolean) => true },
  slots: Object as SlotsType<{
    title?: () => VNodeChild;
    description?: () => VNodeChild;
    trailingDescription?: () => VNodeChild;
    default?: () => VNodeChild;
    badge?: () => VNodeChild;
    leading?: () => VNodeChild;
    trailing?: () => VNodeChild;
    actions?: () => VNodeChild;
    expanded?: () => VNodeChild;
  }>,
  setup(props, { slots, emit }) {
    const content = ref<HTMLElement | null>(null), selection = inject<{ value: ListRowSelection } | null>(kjunListSelectionKey, null);
    const hold = useLongPress(() => props.disabled || props.busy ? undefined : props.onLongPress);
    const shape = inject(kjunListShapeKey, null), id = useKjunId("kjun-");
    // In a reorderable section a row its order lists draws move buttons after its own actions.
    const reorder = inject(kjunReorderKey, null), messages = useKjunMessages();
    // Like React: the row's choice comes from the section when the section owns the value.
    const state = computed(() => {
      const current = selection?.value ?? noSelection, choice = listRowChoice(current, props.value, props.selected, props.checked);
      // Like React: a row with `expanded` and no other role opens its own content.
      const expandable = listRowExpandable({ expanded: props.expanded, checked: props.checked, selected: choice.selected, href: props.href });
      const press = choice.press, handle = press ? (event: MouseEvent) => { press(); props.onClick?.(event); }
        : expandable ? (event: MouseEvent) => { emit("update:expanded", !props.expanded); props.onClick?.(event); } : props.onClick;
      // Like React: a busy row ignores presses (a link its navigation too) but keeps its focus and role.
      const onClick = props.busy && (handle || props.href) ? (event: MouseEvent) => event.preventDefault() : handle;
      const kind = listRowKind({ checked: props.checked, selected: choice.selected, href: props.href, pressable: !!(props.href || onClick || props.onLongPress), mode: current.mode });
      return { mode: current.mode, open: !!shape?.value.open, details: !!shape?.value.details, selected: choice.selected, onClick, kind, expandable };
    });
    // Like React: a switch row (checked) counts as pressable too, and the check runs again when the row becomes pressable.
    watch(() => state.value.kind !== "static", pressable => {
      if (pressable) warnNestedControls(content.value, "KJUN ListRow: a pressable row's content contains buttons or links; move them to actions.");
    }, { flush: "post", immediate: true });
    // Like React, the warnings follow prop changes, not only the first render.
    watchEffect(() => {
      const { kind, mode, selected, details } = state.value;
      warnListRowProps({ checked: props.checked, selected, href: props.href, chevron: props.chevron, looseChoice: (kind === "radio" || kind === "checkbox") && mode === "none", expanded: props.expanded, pressableDetails: details && kind !== "static", current: props.current });
    });
    return () => {
      const { selected, onClick, kind, mode, open, expandable } = state.value;
      const now = listRowCurrent(kind, props.current);
      const slotted = slots.leading?.(), trailing = slots.trailing?.(), actions = slots.actions?.(), body = slots.default?.(), badge = slots.badge?.();
      // Like React's node title: the title slot takes the title's place and type; its text names the move buttons.
      const titleSlot = slots.title?.(), titled = hasContent(titleSlot), title = titled ? titleSlot : props.title, titleName = titled ? slotText(titleSlot) : props.title;
      const hasLeading = hasContent(slotted);
      const geometry = listLeadingGeometry({ size: props.leadingSize, custom: hasLeading, background: props.iconBackground != null, open });
      const glyph = props.icon ? <KjunIcon name={props.icon} class="kjun-list-icon" size={geometry.iconSize} style={{ color: props.iconColor }} /> : null;
      const leading = hasLeading ? slotted : glyph && geometry.tile ? <span class="kjun-list-icon-background" style={props.iconBackground != null ? { backgroundColor: props.iconBackground } : undefined} aria-hidden="true">{glyph}</span> : glyph;
      // Like React: choice rows in an open section or a multiple-choice list draw a mark, empty until chosen; other rows
      // draw a check when selected.
      const choiceRow = kind === "radio" || kind === "checkbox", end = listRowEnd({ kind, selected, mode, open, busy: props.busy });
      const mark = end === "mark" ? <span class="kjun-list-mark" data-kind={kind} data-checked={selected ? "" : undefined} aria-hidden="true">{selected && <KjunIcon name="check" size={tokens.extensions.list.markIconSize} />}</span>
        : end === "check" && <KjunIcon name="check" class="kjun-list-check" size={tokens.iconSizes.default} />;
      const leadingStyle = leading && geometry.size ? { "--_kjun-list-leading-width": `${geometry.column}px`, "--_kjun-list-leading-height": `${geometry.width}px`, "--_kjun-list-tile-size": `${geometry.width}px` } : undefined;
      // Like React: a pressable row is named by its title, badge and end value and described by its description and content.
      const hasBadge = hasContent(badge), hasTrailing = hasContent(trailing), hasBody = hasContent(body);
      // Like React: a node description (the slot) takes the prop's place; a second end line goes with a value beside the text.
      const descriptionSlot = slots.description?.(), described = hasContent(descriptionSlot), description = described ? descriptionSlot : props.description, hasDescription = described || !!props.description;
      const subSlot = slots.trailingDescription?.(), subbed = hasContent(subSlot), sub = subbed ? subSlot : props.trailingDescription, hasSub = subbed || !!props.trailingDescription;
      const subValue = hasTrailing && hasSub && props.trailingPosition === "side" && !state.value.details;
      warnListTrailingDescription({ given: hasSub, applies: subValue, hasTrailing, details: state.value.details });
      const names = props.ariaLabel ? undefined : [id + "-title", hasBadge && id + "-badge", hasTrailing && id + "-trailing"].filter(Boolean).join(" ");
      const notes = [hasDescription && id + "-description", subValue && id + "-trailing-description", hasBody && id + "-content"].filter(Boolean).join(" ") || undefined;
      const label = { ...hold(), "aria-label": props.ariaLabel, "aria-labelledby": names, "aria-describedby": notes };
      const titleText = <span id={id + "-title"} class="kjun-list-title" data-clamp={props.titleLines ? "" : undefined} style={props.titleLines ? { WebkitLineClamp: props.titleLines } : undefined}>{title}</span>;
      const arrow = listRowChevron(kind, expandable, props.chevron, props.chevronPosition);
      const indicator = end === "spinner" ? spinnerGlyph({ class: "kjun-list-busy", size: tokens.extensions.list.endIconSize }) : arrow && <KjunIcon name="chevron-right" class="kjun-list-chevron" size={tokens.extensions.list.endIconSize} />;
      const titleBlock = hasBadge || arrow === "title" ? <span class="kjun-list-title-row">
        {titleText}
        {hasBadge && <span id={id + "-badge"} class="kjun-list-badge">{badge}</span>}
        {arrow === "title" && <span class="kjun-list-title-indicator" aria-hidden="true">{indicator}</span>}
      </span> : titleText;
      const endValue = hasTrailing && (subValue
        ? <span class="kjun-list-trailing" data-lines="2"><span id={id + "-trailing"} class="kjun-list-trailing-value">{trailing}</span><span id={id + "-trailing-description"} class="kjun-list-trailing-description">{sub}</span></span>
        : <span id={id + "-trailing"} class="kjun-list-trailing">{trailing}</span>), onTitle = hasTrailing && props.trailingPosition === "title", below = hasTrailing && props.trailingPosition === "below";
      const contents = <>
        {leading && <span class="kjun-list-leading">{leading}</span>}
        <span class="kjun-list-body">{onTitle ? <span class="kjun-list-value-line">{titleBlock}{endValue}</span> : titleBlock}{below && endValue}{hasDescription && <span id={id + "-description"} class="kjun-list-description" data-clamp={props.descriptionLines ? "" : undefined} style={props.descriptionLines ? { WebkitLineClamp: props.descriptionLines } : undefined}>{description}</span>}{hasBody && <span ref={content} id={id + "-content"} class="kjun-list-content">{body}</span>}</span>
        {!onTitle && !below && endValue}
        {mark}
        {props.checked !== undefined && <span class={"kjun-switch kjun-switch--md" + (props.checked ? " kjun-switch--on" : "")} aria-hidden="true"><span class="kjun-switch-thumb">{props.busy && spinnerGlyph({ class: "kjun-switch-spinner", size: tokens.extensions.switch.spinnerSize })}</span></span>}
        {expandable && end !== "spinner" ? <KjunIcon name="chevron-down" class="kjun-list-chevron kjun-list-expand-icon" size={tokens.iconSizes.default} />
          : arrow !== "title" && indicator}
      </>;
      // Like React: a switch row is one switch control and the drawn switch is decoration; a choice row is a radio (a
      // checkbox in a multiple-choice section).
      const main = kind === "switch"
        ? <button class="kjun-list-main" type="button" role="switch" aria-checked={props.checked} {...label} aria-busy={props.busy || undefined} disabled={props.disabled}
            onClick={(event: MouseEvent) => { if (props.busy) return; emit("update:checked", !props.checked); onClick?.(event); }}>{contents}</button>
        : choiceRow
          ? <button class="kjun-list-main" type="button" role={kind} aria-checked={!!selected} {...label} aria-busy={props.busy || undefined} disabled={props.disabled} onClick={(event: MouseEvent) => onClick?.(event)}>{contents}</button>
        : props.href
          ? <a class="kjun-list-main" {...listLinkProps(safeLinkHref(props.href), props.disabled, props.busy)} target={props.target} rel={linkRel(props.target, props.rel)} {...label} aria-current={now} aria-disabled={props.disabled || undefined} aria-busy={props.busy || undefined}
              onClick={(event: MouseEvent) => { if (props.disabled) event.preventDefault(); else onClick?.(event); }}>{contents}</a>
        : onClick || props.onLongPress
          ? <button class="kjun-list-main" type="button" {...label} aria-current={now} aria-expanded={expandable ? !!props.expanded : undefined} aria-controls={expandable ? id + "-expanded" : undefined} aria-busy={props.busy || undefined} disabled={props.disabled} onClick={(event: MouseEvent) => onClick?.(event)}>{contents}</button>
          : <div class="kjun-list-main" aria-current={now}>{contents}</div>;
      // A disabled row disables its actions too, so the row never reads as partly available.
      // In a single-choice section the list is a radiogroup, so its items drop their listitem role.
      const place = reorder?.value ? reorderPlace(reorder.value.order, props.value) : null;
      return <li class="kjun-list-row" role={mode === "single" ? "none" : undefined} data-leading={leading ? (hasLeading ? "" : "icon") : undefined} data-leading-size={leading ? geometry.size : undefined} style={leadingStyle} data-destructive={props.destructive || undefined} data-emphasized={props.emphasized || undefined} data-current={now ? "" : undefined} data-trailing={below ? "below" : undefined} data-disabled={props.disabled || undefined} data-reordering={place && reorder!.value!.grabbed === props.value || undefined} data-expandable={expandable ? "" : undefined}>{main}{(hasContent(actions) || place) && <div class="kjun-list-actions" data-disabled={props.disabled || undefined} inert={props.disabled || undefined}>{actions}{place && renderReorderControls(reorder!.value!, place, props.value!, titleName || props.ariaLabel || "", messages.value)}</div>}{expandable && <div id={id + "-expanded"} class="kjun-list-expanded"><KjunCollapse open={!!props.expanded}><div class="kjun-list-expanded-body">{slots.expanded?.()}</div></KjunCollapse></div>}</li>;
    };
  },
});

const kjunListSectionProps = {
  title: { type: String, default: undefined },
  description: { type: String, default: undefined },
  ariaLabel: { type: String, default: undefined },
  /** Paints the surface background (default true); false lets the page background show through; "muted" paints the muted fill, which sets rows apart inside a white card or modal. */
  surface: { type: [Boolean, String] as PropType<ListSectionSurface>, default: true },
  /** Runs the section past its container's content edge to the container's edge: inside a KjunCard body by the card's
   * padding, elsewhere by the rows' 16px. Rows, heading and footer take that inset, so their text stays on the content line
   * around the section while row fills and dividers reach the edge. The section is flat (radius does not apply); an open
   * section keeps its own inset. Leave room for the overhang: a parent that clips its overflow cuts it off. */
  bleed: { type: Boolean, default: false },
  /** Draws dividers between rows (default true; false in a details section). An open section draws none; giving it true warns in development. */
  divider: { type: Boolean, default: undefined },
  /** "compact" rows keep the 16px inset but are 44 tall (the touch minimum) instead of 56. A details section keeps its own 32px rows. */
  density: { type: String as PropType<"default" | "compact">, default: "default" },
  /** Rounds the rows into a card on the card radius steps; the title, actions and footer stay outside it (default "none", or the KjunListGroup's). An open section has no card. */
  radius: { type: String as PropType<CardRadius>, default: undefined },
  /** "open" puts the rows on the page with no card or dividers: larger titles, icons on rounded squares, and a filled mark for the chosen row (default "default", or "open" in an open KjunListGroup).
   * "details" is for rows that are read, not pressed ("Payment method / Visa"): 32 tall, no dividers, the label secondary and the value in the text color with the room the label leaves. */
  variant: { type: String as PropType<ListSectionVariant>, default: undefined },
  /** "title" is the 16px heading, "label" the small caption above the rows; by default a title with a description is a heading and one without is a label. */
  titleVariant: { type: String as PropType<"title" | "label">, default: undefined },
  /** Heading level of the title (default 3). */
  headingLevel: { type: Number as PropType<2 | 3 | 4>, default: 3 },
  /** "single": the rows are one choice and the list a radio group with one Tab stop and arrow keys; "multiple": each row is a checkbox. Rows are choices when given `selected`, or a `value` with the section's v-model. */
  selectionMode: { type: String as PropType<ListSelectionMode>, default: "none" },
  /** v-model: the chosen rows' values, owned by the app: one value (null for none) with "single", a list with "multiple". */
  modelValue: { type: [String, Number, Array] as PropType<ListChoiceValue | null | ListChoiceValue[]>, default: undefined },
  /** Rows listed in `order` get up and down buttons. The app keeps the order, renders its rows in it and saves it. */
  reorderable: { type: Boolean, default: false },
  /** v-model:order. The row values in the order shown; a row whose value is not listed cannot move. */
  order: { type: Array as PropType<readonly ListChoiceValue[]>, default: undefined },
  /** "buttons" (default): up and down buttons; "handle": a grip that drags with a pointer and is grabbed with Enter or Space, then moved with the arrow keys; "both". */
  reorderControls: { type: String as PropType<KjunListReorderControls>, default: "buttons" },
  /** Turns the move controls off, such as while the list is sorted by a rule. */
  reorderDisabled: { type: Boolean, default: false },
  /** Why moving is off, shown under the rows and read with the buttons. */
  reorderDisabledText: { type: String, default: undefined },
} as const;
export type KjunListSectionProps = ExtractPublicPropTypes<typeof kjunListSectionProps>;
// A ref, so a group whose variant changes updates its sections' corners too.
const kjunListGroupKey = Symbol("kjunListGroup");
/** Slots: default (KjunListRow items), badge (after the title, centered on its first line, such as a KjunBadge count; read with the title as the list's name), actions, loading (in place of the rows while they load), empty (in place of no rows), footer. Events: update:modelValue, update:order (the next order when a row moves), reorder (the move in detail). id, class and style fall through to the root section. */
export const KjunListSection = defineComponent({
  name: "KjunListSection",
  props: kjunListSectionProps,
  emits: {
    "update:modelValue": (_value: ListChoiceValue | ListChoiceValue[]) => true,
    "update:order": (_order: ListChoiceValue[]) => true,
    reorder: (_move: KjunListReorderMove) => true,
  },
  slots: Object as SlotsType<{
    default?: () => VNodeChild;
    badge?: () => VNodeChild;
    actions?: () => VNodeChild;
    loading?: () => VNodeChild;
    empty?: () => VNodeChild;
    footer?: () => VNodeChild;
  }>,
  setup(props, { slots, emit }) {
    const id = useKjunId("kjun-"), group = inject<{ value: ListGroupVariant } | null>(kjunListGroupKey, null);
    const choice = computed(() => props.selectionMode === "single"), list = ref<HTMLElement | null>(null), actionsBox = ref<HTMLElement | null>(null);
    const note = () => props.reorderable && props.reorderDisabled && props.reorderDisabledText ? id + "-reorder" : undefined;
    const reorder = useReorder({ reorderable: () => props.reorderable, order: () => props.order, disabled: () => props.reorderDisabled, controls: () => props.reorderControls, noteId: note, list: () => list.value,
      onOrderChange: order => emit("update:order", order), onReorder: move => emit("reorder", move) });
    const shape = computed(() => listSectionShape({ radius: props.radius, group: group?.value, variant: props.variant, title: props.title, description: props.description, titleVariant: props.titleVariant, bleed: props.bleed }));
    provide(kjunListSelectionKey, computed<ListRowSelection>(() => ({ mode: props.selectionMode, value: props.modelValue, onValueChange: ((value: ListChoiceValue | ListChoiceValue[]) => emit("update:modelValue", value)) as ListSelection["onValueChange"] })));
    watchEffect(onCleanup => { if (choice.value && list.value) onCleanup(bindRadioKeyboard(list.value)); }, { flush: "post" });
    watchEffect(() => warnListSectionProps({ open: shape.value.open, divider: props.divider, details: shape.value.details, compact: props.density === "compact" }));
    // v-model always has its update event, so only the value's form is checked.
    watchEffect(() => warnListSelection({ mode: props.selectionMode, value: props.modelValue, handled: true }));
    provide(kjunListShapeKey, computed(() => ({ open: shape.value.open, details: shape.value.details, compact: props.density === "compact" && !shape.value.details })));
    watchEffect(onCleanup => { if (actionsBox.value) onCleanup(observeListHeadingActions(actionsBox.value)); }, { flush: "post" });
    return () => {
      const actions = slots.actions?.(), badge = props.title ? slots.badge?.() : undefined, hasBadge = hasContent(badge), children = slots.default?.(), loading = slots.loading?.(), empty = slots.empty?.(), footer = slots.footer?.();
      // Like React: a rounded section is a card of rows only; its title, actions and footer stay on the page around it.
      const { open, details, corner, bare, outside, bleed } = shape.value, look = open ? "open" : details ? "details" : undefined;
      const rounded = corner === "none" ? undefined : { borderRadius: `var(--_kjun-geometry-card-radii-${corner})` };
      const Heading = `h${props.headingLevel}` as "h3", compact = props.density === "compact" && !details ? "compact" : undefined;
      // The list carries the name and the description; a named section would make every settings group a page landmark.
      const hasFooter = hasContent(footer), describedBy = [props.description && id + "-description", hasFooter && id + "-footer"].filter(Boolean).join(" ") || undefined;
      // Loading content announces itself (a skeleton's loadingText is a status), so the wrapper only places it.
      const rows = hasContent(loading) ? <div class="kjun-list-loading">{loading}</div>
        : hasContent(children)
        ? <ul ref={list} class="kjun-list" role={choice.value ? "radiogroup" : undefined} aria-label={props.ariaLabel || undefined} aria-labelledby={props.ariaLabel || !props.title ? undefined : hasBadge ? id + " " + id + "-badge" : id} aria-describedby={describedBy} data-divider={props.divider ?? !details ? undefined : "false"} data-density={compact} data-variant={look}>{children}</ul>
        : hasContent(empty) ? <div class="kjun-list-empty" data-density={compact}>{empty}</div> : null;
      return (
        <section class="kjun-list-section" data-surface={listSectionSurface(props.surface).attribute} data-outside={outside || undefined} data-bleed={bleed || undefined} data-variant={look}>
          {(props.title || props.description || hasContent(actions)) && (
            <div class="kjun-list-heading" data-bare={bare ? "" : undefined}><div>{hasBadge ? <div class="kjun-list-heading-title"><Heading id={id}>{props.title}</Heading><span id={id + "-badge"} class="kjun-list-heading-badge">{badge}</span></div> : props.title && <Heading id={id}>{props.title}</Heading>}{props.description && <p id={id + "-description"}>{props.description}</p>}</div>{hasContent(actions) && <div ref={actionsBox} class="kjun-list-heading-actions">{actions}</div>}</div>
          )}
          {outside ? <div class="kjun-list-panel" data-surface={listSectionSurface(props.surface).attribute} style={rounded}>{rows}</div> : rows}
          {note() && <div id={note()} class="kjun-list-footer">{props.reorderDisabledText}</div>}
          {hasFooter && <div id={id + "-footer"} class="kjun-list-footer">{footer}</div>}
          {/* Each move is announced: the row and its new place. */}
          {props.reorderable && <span class="kjun-sr-only" role="status">{reorder.said.value}</span>}
        </section>
      );
    };
  },
});

const kjunListGroupProps = {
  /** "inset" (default) rounds every section and keeps them 24px apart; "flush" keeps square sections 8px apart; "open" puts every section's rows on the page with no card or dividers, 20px apart. */
  variant: { type: String as PropType<ListGroupVariant>, default: "inset" },
} as const;
export type KjunListGroupProps = ExtractPublicPropTypes<typeof kjunListGroupProps>;
/** Stacks KjunListSections with one spacing and corner rule. Slot: default (KjunListSection items). id, class and style fall through to the root. */
export const KjunListGroup = defineComponent({
  name: "KjunListGroup",
  props: kjunListGroupProps,
  slots: Object as SlotsType<{ default?: () => VNodeChild }>,
  setup(props, { slots }) {
    provide(kjunListGroupKey, computed(() => props.variant));
    return () => <div class="kjun-list-group" data-variant={props.variant}>{slots.default?.()}</div>;
  },
});

/** Non-row content inside a KjunListSection (a theme switcher, a note) on the rows' inset and dividers. Slot: default. */
export const KjunListItem = defineComponent({
  name: "KjunListItem",
  slots: Object as SlotsType<{ default?: () => VNodeChild }>,
  setup(_, { slots }) {
    const selection = inject<{ value: ListRowSelection } | null>(kjunListSelectionKey, null);
    return () => <li class="kjun-list-item" role={selection?.value.mode === "single" ? "none" : undefined}>{slots.default?.()}</li>;
  },
});
export type KjunListItemProps = Record<string, never>;
