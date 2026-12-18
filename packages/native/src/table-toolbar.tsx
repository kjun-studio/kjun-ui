import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { typeStyle } from "./typography";
import { tokens } from "@kjun-ui/tokens";
import type { TableToolbarProps } from "../../../shared/package-runtime/table-presentation";
import { KjunButton } from "./button";
import { KjunInput } from "./input";
import { KjunSelect } from "./select-control";
import { useState } from "react";
import { View } from "react-native";
import { KText, content } from "./internal";
import { useKjunStyles } from "./provider";
export function TableToolbar<Row extends object>({ selectable, selected, allSelected, toggleAll, clearSelection, canClear, selectionSearch,
  renderSelectionToolbar, searchable, search, searchChange, searchPlaceholder, toolbar, sortOptions = [], sortValue, sortChange }: TableToolbarProps<Row>) {
  const m = useKjunMessages();
  const sorting = sortOptions.length > 0, query = search.trim();
  const active = selectable && selected.length > 0;
  const tools = !active || !canClear;
  const showSearch = searchable && (tools || selectionSearch === "inline");
  const inline = active && showSearch;
  const [narrow, setNarrow] = useState(false);
  const compact = inline && narrow;
  const { colors } = useKjunStyles();
  const toolbarStyle = {
    flexDirection: "row",
    alignItems: "center",
    rowGap: tokens.dimension.value8,
    columnGap: compact ? tokens.dimension.value4 : tokens.dimension.value8,
    flexWrap: "wrap",
    // Touch buttons are 44pt tall, so both bars share that height plus their padding and selecting never moves the table.
    minHeight: Math.max(tokens.table.toolbarMinimumHeight, tokens.native.minimumTouchTarget + tokens.dimension.value8 * 2),
    paddingVertical: tokens.dimension.value8,
    paddingHorizontal: tokens.dimension.value12,
    backgroundColor: colors.secondary,
    borderBottomWidth: tokens.border.defaultWidth,
    borderBottomColor: colors.border,
  } as const;
  if (!active && !searchable && !sorting && !toolbar) return null;
  const count = active && (
    <KText style={{ fontWeight: typeStyle("control").fontWeight, color: colors.brand, marginRight: query || inline ? undefined : "auto" }}>
      {m.selectedItems(selected.length)}
    </KText>
  );
  const actions = active && renderSelectionToolbar?.(selected);
  return (
    <View onLayout={searchable ? event => setNarrow(event.nativeEvent.layout.width < tokens.responsive.tableSelection) : undefined}
      role={active ? "group" : undefined} accessibilityLabel={active ? m.selectionActions : undefined}
      style={[toolbarStyle, { backgroundColor: active ? colors.brandSubtleBg : colors.surface },
        active && !inline && { paddingLeft: tokens.dimension.value8 }]}>
      {showSearch && (
        <View style={compact
          ? { flexGrow: 1, flexBasis: tokens.table.searchMinimumWidth, maxWidth: "100%", marginRight: tokens.dimension.value4 }
          : { width: tokens.table.searchWidth, maxWidth: "100%", marginRight: inline ? "auto" : undefined }}>
          <KjunInput size="sm" value={search} ariaLabel={m.searchTable} placeholder={searchPlaceholder}
            prefixIcon="search" clearable onChangeText={searchChange} />
        </View>
      )}
      {active && <>
        {compact && count}
        <KjunButton size="sm" variant="ghost" prefixIcon="x" ariaLabel={m.deselectAll}
          style={inline && { alignSelf: "center" }} disabled={!canClear} onPress={clearSelection} />
        {!compact && count}
        {query && !inline ? <KText style={{ ...typeStyle("caption"), color: colors.textSecondary, marginRight: "auto" }}>{m.selectionInSearch(query)}</KText> : null}
        {!allSelected && (
          <KjunButton size="sm" variant="ghost" style={inline && { alignSelf: "center" }} onPress={toggleAll}>
            {query ? m.selectAllResults : m.selectAll}
          </KjunButton>
        )}
        {inline && actions ? (
          <View style={{ marginLeft: compact ? "auto" : undefined, maxWidth: "100%", flexDirection: "row", flexWrap: "wrap" }}>
            {content(actions)}
          </View>
        ) : content(actions)}
      </>}
      {tools && sorting && (
        <View style={{ flexGrow: 1, flexShrink: 0, flexBasis: tokens.table.sortMinimumWidth, minWidth: tokens.table.sortMinimumWidth, maxWidth: tokens.table.searchWidth }}>
          <KjunSelect size="sm" ariaLabel={m.sortBy} options={sortOptions} value={sortValue ?? ""} onValueChange={(value) => sortChange?.(String(value ?? ""))} />
        </View>
      )}
      {tools && toolbar}
    </View>
  );
}
