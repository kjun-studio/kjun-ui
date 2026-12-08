import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { tokens, type InputSize } from "@kjun-ui/tokens";
import { forwardRef, useState, type ForwardedRef, type ReactElement, type ReactNode, type RefAttributes } from "react";
import { useSearchInputModel, type SearchInputModelProps } from "../../../shared/package-runtime/search-input";
import { SearchField, type SearchFieldInputProps } from "./combobox";
import type { KjunTextInputHandle } from "./handles";
import { KjunInput } from "./input";
import { useKjunStyles } from "./provider";
import { SelectOption,optionLabel } from "./select-options";
import { KjunSpinnerGlyph } from "./spinner-glyph";
import { searchMatchNode } from "./search-match";
export interface KjunSearchInputProps<T extends SelectOption = SelectOption> extends SearchInputModelProps<T>,
  // The input's own props; value, typing and the popup stay with the search field.
  Pick<SearchFieldInputProps, "nativeID" | "testID" | "autoFocus" | "readOnly" | "style" | "containerStyle" | "enterKeyHint"
    | "autoCapitalize" | "autoCorrect" | "accessibilityHint" | "onFocus" | "onBlur"> {
  placeholder?: string;
  ariaLabel?: string;
  error?: boolean;
  clearable?: boolean;
  /** The leading search icon. False drops it; a plain-mode loading spinner then sits at the end of the field. */
  searchIcon?: boolean;
  size?: InputSize;
  /** Plain mode: the search icon turns into a spinner while results load elsewhere on the screen (a table, a grid). */
  loading?: boolean;
  itemKey?: string;
  labelField?: string;
  emptyText?: string;
  /** Shown when loadOptions rejects, instead of the empty text. */
  errorText?: string;
  /** Marks the query's first match in each result label. */
  highlightMatch?: boolean;
  /** highlight(text) marks the query in any text the option shows; put its result inside a Text. */
  renderOption?: (option: T, context: { highlight: (text: string) => ReactNode }) => ReactNode;
  onSelect?: (option: T) => void;
  /** The keyboard's search key without a chosen result; gets the typed query, sent to onValueChange first even inside a debounce. */
  onEnter?: (query: string) => void;
  onClear?: () => void;
}
// forwardRef drops type parameters; the cast keeps KjunSearchInput generic over its option type.
export const KjunSearchInput = forwardRef(function KjunSearchInput<T extends SelectOption = SelectOption>({
  value,
  placeholder,
  ariaLabel,
  disabled = false,
  error = false,
  clearable = true,
  searchIcon = true,
  debounce = 0,
  size = "md",
  loading = false,
  loadOptions,
  itemKey = "id",
  labelField = "name",
  minChars = 2,
  emptyText,
  errorText,
  highlightMatch = false,
  renderOption,
  onValueChange,
  onSelect,
  onSearchError,
  onEnter,
  onClear,
  ...inputProps
}: KjunSearchInputProps<T>, ref: ForwardedRef<KjunTextInputHandle>) {
  const m = useKjunMessages();
  const { colors } = useKjunStyles();
  placeholder ??= m.search;
  emptyText ??= m.noResults;
  errorText ??= m.searchFailed;
  const [open, setOpen] = useState(false);
  const model = useSearchInputModel({ value, disabled, debounce, loadOptions, minChars, onValueChange, onSearchError }, open);
  const { query, options, loading: searching, failed } = model;
  const update = (value: string) => {
    model.update(value);
  };
  const clear = () => {
    setOpen(false);
    model.clear();
    onClear?.();
  };
  // The keyboard's return key reads as search.
  const input = { enterKeyHint: "search" as const, ...inputProps };
  const enter = () => {
    model.flush();
    onEnter?.(query);
  };
  const spinner = <KjunSpinnerGlyph size={tokens.input[size].iconSize} color={disabled ? colors.textDisabled : colors.textTertiary} />;
  if (!loadOptions)
    return (
      <KjunInput
        {...input}
        ref={ref}
        error={error}
        value={query}
        prefixIcon={searchIcon ? "search" : undefined}
        // The spinner takes the search icon's place, so the text inset does not move while results load.
        // Without the icon it sits at the end instead, where it does not push the text either.
        prefix={loading && searchIcon ? spinner : undefined}
        suffix={loading && !searchIcon ? spinner : undefined}
        aria-busy={loading || undefined}
        size={size}
        placeholder={placeholder}
        ariaLabel={ariaLabel || placeholder}
        disabled={disabled}
        clearable={clearable}
        onChangeText={update}
        onClear={clear}
        onSubmitEditing={enter}
      />
    );
  return (
    <SearchField
      inputProps={input}
      inputRef={ref}
      error={error}
      value={query}
      size={size}
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      disabled={disabled}
      clearable={clearable}
      searchIcon={searchIcon}
      open={open}
      onOpenChange={setOpen}
      options={options}
      labelKey={labelField}
      itemKey={itemKey}
      emptyText={
        query.length < minChars ? m.minChars(minChars) : emptyText
      }
      loading={searching}
      failed={failed}
      errorText={errorText}
      match={highlightMatch ? query : undefined}
      renderOption={renderOption && ((o) => renderOption(o, { highlight: (text) => searchMatchNode(text, query) }))}
      onValueChange={update}
      onSelect={(o) => {
        model.select(optionLabel(o, labelField));
        onSelect?.(o);
        setOpen(false);
      }}
      onClear={clear}
      onEnter={() => {
        // A search started with the search key shows its results elsewhere; the panel steps aside.
        setOpen(false);
        onEnter?.(query);
      }}
    />
  );
}) as <T extends SelectOption = SelectOption>(
  props: KjunSearchInputProps<T> & RefAttributes<KjunTextInputHandle>) => ReactElement;
