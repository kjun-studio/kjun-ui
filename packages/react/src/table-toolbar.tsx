import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { tokens } from "@kjun-ui/tokens";
import type { TableToolbarProps } from "../../../shared/package-runtime/table-presentation";
import { KjunButton } from "./button";
import { KjunInput } from "./input";
import { KjunSelect } from "./select-control";
export function TableToolbar<Row extends object>({ selectable, selected, allSelected, toggleAll, clearSelection, canClear, selectionSearch,
  renderSelectionToolbar, searchable, search, searchChange, searchPlaceholder, toolbar, sortOptions = [], sortValue, sortChange }: TableToolbarProps<Row>) {
  const m = useKjunMessages();
  const sorting = sortOptions.length > 0, query = search.trim();
  const active = selectable && selected.length > 0;
  const tools = !active || !canClear;
  const showSearch = searchable && (tools || selectionSearch === "inline");
  const inline = active && showSearch;
  if (!active && !searchable && !sorting && !toolbar) return null;
  return (
    <div className={active ? "kjun-table-selection" : "kjun-table-toolbar"} data-search-inline={inline || undefined}
      role={active ? "group" : undefined} aria-label={active ? m.selectionActions : undefined}>
      {showSearch && (
        <KjunInput size="sm" style={{ width: inline ? "100%" : tokens.table.searchWidth, maxWidth: "100%" }}
          value={search} ariaLabel={m.searchTable} placeholder={searchPlaceholder}
          prefixIcon="search" clearable onValueChange={searchChange} />
      )}
      {active && <>
        <KjunButton size="sm" variant="ghost" prefixIcon="x" ariaLabel={m.deselectAll} disabled={!canClear} onClick={clearSelection} />
        <strong>{m.selectedItems(selected.length)}</strong>
        {query && !inline && <span className="kjun-table-selection-query">{m.selectionInSearch(query)}</span>}
        {!allSelected && (
          <KjunButton size="sm" variant="ghost" onClick={toggleAll}>
            {query ? m.selectAllResults : m.selectAll}
          </KjunButton>
        )}
        {renderSelectionToolbar?.(selected)}
      </>}
      {tools && sorting && (
        <div className="kjun-table-sort">
          <KjunSelect size="sm" ariaLabel={m.sortBy} options={sortOptions} value={sortValue ?? ""} onValueChange={(value) => sortChange?.(String(value ?? ""))} />
        </div>
      )}
      {tools && toolbar}
    </div>
  );
}
