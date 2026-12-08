import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { usePopupFocusGuard } from "../../../shared/package-runtime/use-layer";
import { useComboboxModel } from "../../../shared/package-runtime/combobox";
import { tokens, type InputSize } from "@kjun-ui/tokens";
import { useId,useRef,type ReactNode,type Ref } from "react";
import { Platform, View } from "react-native";
import { KjunSpinner } from "./display";
import { KjunInput,FieldContext,type KjunInputProps } from "./input";
import type { KjunTextInputHandle } from "./handles";
import { KText } from "./internal";
import { FloatingPanel } from "./layers";
import { useKjunStyles } from "./provider";
import {
OptionRow,
OptionValue,
SelectOption,
optionDisabled,
optionLabel,
optionKey,
} from "./select-options";
export interface KjunComboboxProps<T extends SelectOption = SelectOption> {
  value: OptionValue | null;
  options?: T[];
  placeholder?: string;
  ariaLabel?: string;
  labelKey?: string;
  valueKey?: string;
  /** Replaces the default ranked label/searchKeys match; results keep the original order. */
  filterFn?: (option: T, query: string) => boolean;
  /** Option fields searched besides the label; matches rank after label matches. */
  searchKeys?: string[];
  size?: InputSize;
  disabled?: boolean;
  error?: boolean;
  clearable?: boolean;
  emptyText?: string;
  /** Candidates are being fetched: the list shows a searching row and options cannot be chosen. */
  loading?: boolean;
  renderOption?: (option: T, selected: boolean) => ReactNode;
  onValueChange?: (v: OptionValue | null) => void;
  onChange?: (v: OptionValue | null) => void;
  onSearch?: (v: string) => void;
  onClear?: () => void;
}
export function KjunCombobox<T extends SelectOption = SelectOption>({
  value,
  options = [],
  placeholder,
  ariaLabel,
  labelKey = "label",
  valueKey = "value",
  filterFn,
  searchKeys,
  size = "md",
  disabled = false,
  error = false,
  clearable = false,
  emptyText,
  loading = false,
  renderOption,
  onValueChange,
  onChange,
  onSearch,
  onClear,
}: KjunComboboxProps<T>) {
  const m = useKjunMessages();
  placeholder ??= m.searchOrSelect;
  emptyText ??= m.noResults;
  const model = useComboboxModel({ value, options, labelKey, valueKey, disabled, filterFn, searchKeys,
    onValueChange, onChange, onSearch, onClear });
  return (
    <SearchField
      error={error}
      value={model.displayValue}
      size={size}
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      disabled={disabled}
      clearable={clearable}
      open={model.open}
      onOpenChange={model.changeOpen}
      options={model.options}
      labelKey={labelKey}
      itemKey={valueKey}
      emptyText={emptyText}
      loading={loading}
      isSelected={model.isSelected}
      renderOption={renderOption}
      onValueChange={(v) => model.search(v, false)}
      onSelect={model.select}
      onClear={model.clear}
    />
  );
}
export interface SearchFieldProps<T extends SelectOption> {
  value: string;
  size: InputSize;
  placeholder: string;
  ariaLabel?: string;
  disabled?: boolean;
  error?: boolean;
  clearable?: boolean;
  /** Leading search icon; false leaves the text at the field's own inset. */
  searchIcon?: boolean;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  options: T[];
  labelKey: string;
  itemKey: string;
  emptyText: string;
  loading?: boolean;
  /** A failed request; shown instead of the empty text so the two never look alike. */
  failed?: boolean;
  errorText?: string;
  /** The field's chosen option: checked in the list. */
  isSelected?: (o: T) => boolean;
  renderOption?: (o: T, selected: boolean) => ReactNode;
  /** Marks this query in the default option labels (SearchInput highlightMatch). */
  match?: string;
  onValueChange: (v: string) => void;
  onSelect: (o: T) => void;
  onClear?: () => void;
  onEnter?: () => void;
  /** SearchInput's own input props (nativeID, testID, autoFocus, focus handlers) and its ref, for the field on the page. */
  inputProps?: SearchFieldInputProps;
  inputRef?: Ref<KjunTextInputHandle>;
}
/** Input props a search field passes through; the field owns value, typing and the popup wiring. */
export type SearchFieldInputProps = Omit<KjunInputProps, "value" | "size" | "placeholder" | "ariaLabel" | "disabled" | "error" | "clearable"
  | "prefixIcon" | "onChangeText" | "onClear" | "onSubmitEditing" | "onPressIn">;
export function SearchField<T extends SelectOption>({
  value,
  size,
  placeholder,
  ariaLabel,
  disabled,
  error,
  clearable,
  searchIcon = true,
  open,
  onOpenChange,
  options,
  labelKey,
  itemKey,
  emptyText,
  loading,
  failed = false,
  errorText = "",
  isSelected,
  renderOption,
  match,
  onValueChange,
  onSelect,
  onClear,
  onEnter,
  inputProps: own,
  inputRef,
}: SearchFieldProps<T>) {
  const m = useKjunMessages();
  const searchId = "kjun-popup-search-" + useId().replace(/:/g, "");
  const clearing = useRef(false);
  const ref = useRef<View>(null),
    { colors } = useKjunStyles();
  const focusGuard = usePopupFocusGuard(ref);
  const openFromPress = () => { if (!disabled) { focusGuard.clear(); onOpenChange(true); } };
  const inputProps = {
    error,
    value,
    size,
    placeholder,
    ariaLabel: ariaLabel || placeholder,
    disabled,
    clearable,
    prefixIcon: searchIcon ? "search" : undefined,
    onChangeText: onValueChange,
    onClear: () => {
      clearing.current = true;
      onClear?.();
      onOpenChange(false);
      queueMicrotask(() => { clearing.current = false; });
    },
    onSubmitEditing: onEnter,
    ...(own?.enterKeyHint ? { enterKeyHint: own.enterKeyHint } : {}),
  };
  return (
    <>
      <View ref={ref} collapsable={false}>
        {/* Like Select: the open field keeps its ring, and the search in the panel shows only its fill. */}
        <KjunInput {...own} ref={inputRef} {...inputProps} {...(Platform.OS === 'web' ? { onClick: openFromPress } : { onPressIn: openFromPress })} aria-expanded={open && !disabled}
          onBlur={(event) => { own?.onBlur?.(event); focusGuard.clear(); }}
          onFocus={(event) => { own?.onFocus?.(event); if (!clearing.current && focusGuard.canOpen()) onOpenChange(true); }} />
      </View>
      <FloatingPanel
        field
        open={open && !disabled}
        onOpenChange={onOpenChange}
        triggerRef={ref}
        placement="bottom-start"
        matchTriggerWidth
        ariaLabel={ariaLabel || placeholder}
        // The search keeps its place on the page: the panel's window draws a focused copy of the field over it
        // (a native modal window takes the keyboard), and the panel below holds only the results, as on the web.
        anchorOverlay={
          <FieldContext.Provider value={null}>
            <KjunInput {...inputProps} style={own?.style} containerStyle={own?.containerStyle} nativeID={searchId} autoFocus aria-expanded />
          </FieldContext.Provider>
        }
      >
        <FieldContext.Provider value={null}>
        {loading ? (
          // Centered like the Select loading row on every platform.
          <View style={{ padding: tokens.dimension.value12, alignItems: "center" }}>
            <KjunSpinner size="sm" text={m.searching} />
          </View>
        ) : failed ? (
          <KText
            accessibilityRole="alert"
            style={{
              padding: tokens.dimension.value12,
              textAlign: "center",
              color: colors.danger,
            }}
          >
            {errorText}
          </KText>
        ) : options.length ? (
          options.map((o, i) => {
            const selected = isSelected?.(o) ?? false;
            return (
              <OptionRow
                key={optionKey(o, itemKey, i)}
                selected={selected}
                disabled={optionDisabled(o)}
                label={optionLabel(o, labelKey)}
                match={match}
                onPress={() => {
                  onSelect(o);
                  onOpenChange(false);
                }}
              >
                {renderOption?.(o, selected)}
              </OptionRow>
            );
          })
        ) : (
          <KText
            style={{
              padding: tokens.dimension.value12,
              textAlign: "center",
              color: colors.textTertiary,
            }}
          >
            {emptyText}
          </KText>
        )}
        </FieldContext.Provider>
      </FloatingPanel>
    </>
  );
}
