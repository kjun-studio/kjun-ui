import { fromNestedControl } from "../../../shared/package-runtime/nested-controls";
import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { tokens } from "@kjun-ui/tokens";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { tableGroupControls, type TableGridProps, type TableViewParts } from "../../../shared/package-runtime/table-presentation";
import { KjunButton, KjunIcon } from "./button";
import { KjunSkeleton } from "./display";
import { TableCheck } from "./table-check";
import { stickyHeaderStuck, tableColumnAlign } from "../../../shared/package-runtime/table-model";
import { tableHeaderRows, tableSpans, tableStickyColumns, tableStickyOffsets } from "../../../shared/package-runtime/table-columns";
import type { TableColumn } from "./table-model";
type Props<Row extends object> = TableGridProps<Row, CSSProperties["maxHeight"]> & TableViewParts<Row, KeyboardEvent<HTMLElement>>;
export function TableGrid<Row extends object>({ columnGroups, cellSpan, mover, initialLoading, skeletonRows, skeletonHidden, state, onRowClick, selectable, checkbox, cell, expandable, expand, renderExpand, emptyContent, emptyText, visible, maxHeight, stickyHeader, sortable, compact, striped, hoverable, ariaLabel, customClass, rowKeyDown, groups, collapsed, toggleGroup, groupLabel, summary, edgeInset, layout, stickyOffset = 0 }: Props<Row>) {
  const m = useKjunMessages();
  // A reorderable table ends each row with its move buttons, after the expand toggle.
  const span = visible.length + Number(selectable) + Number(expandable) + Number(!!mover);
  // With column groups the header has two rows: groups and lone columns on top, the grouped columns under their group.
  const headerRows = tableHeaderRows(visible, columnGroups), lone = headerRows ? 2 : undefined;
  // Sticky columns: the leading run of column.sticky, with the checkbox column before them. Offsets come from the header cells.
  const sticky = tableStickyColumns(visible, selectable), [offsets, setOffsets] = useState<Record<string, number>>({}), [scrolledX, setScrolledX] = useState(false);
  const pin = (key: string) => sticky.keys.has(key)
    ? { "data-sticky-col": "", "data-sticky-edge": key === sticky.edge ? "" : undefined, style: { left: offsets[key] } } : null;
  const bodyRow = (row: Row, i: number) => {
    const spans = tableSpans(visible, cellSpan ? (column) => cellSpan(row, column) : null);
    return (
    <Fragment key={state.key(row, i)}>
      <tr
        className={"kjun-table-row-action " + customClass(row, i)}
        tabIndex={onRowClick ? 0 : undefined}
        onKeyDown={event => rowKeyDown(event, row, i)}
        data-selected={state.selectedRow(row) || undefined}
        // Stripes follow the data rows only, so expanded rows and group headers do not flip them.
        data-stripe={i % 2 === 1 || undefined}
        onClick={event => { if (!fromNestedControl(event)) onRowClick?.(row, i); }}
      >
        {selectable && <td className="kjun-table-action-cell" {...pin(tableStickyColumns.select)}>{checkbox(row, i)}</td>}
        {visible.map((col, c) => {
          if (!spans[c]) return null;
          // Like Vue's attribute merge: the app's class and style join KJUN's rather than replacing them.
          const { key: _key, className: appClass, style: appStyle, ...attributes } = (col.cellProps?.(row, i) ?? {}) as Record<string, unknown> & { className?: string; style?: CSSProperties };
          const pinned = pin(col.key);
          return (
          <td
            {...attributes}
            {...pinned}
            key={col.key}
            colSpan={spans[c] > 1 ? spans[c] : undefined}
            // KJUN's alignment first: a style from cellProps wins, for a merged cell too.
            style={{ textAlign: spans[c] > 1 ? "center" : tableColumnAlign(col), ...pinned?.style, ...appStyle }}
            data-numeric={col.type === "number" || col.align === "right" || undefined} data-date={col.type === "date" || col.type === "datetime" || undefined}
            className={
              (col.secondary ? "kjun-table-secondary " : "") + (spans[c] > 1 ? "kjun-table-merged " : "") +
              (col.className || "") + (appClass ? " " + appClass : "")
            }
          >
            {cell(col, row, i)}
          </td>
          );
        })}
        {expandable && <td className="kjun-table-action-cell">{expand(row, i)}</td>}
        {mover && <td className="kjun-table-action-cell kjun-table-reorder-cell" onClick={(event) => event.stopPropagation()}>{mover(row, i)}</td>}
      </tr>
      {expandable &&
        state.expanded.includes(state.key(row, i)) && (
          <tr className="kjun-table-expanded" data-after-selection={selectable || undefined}>
            <td colSpan={span}>
              {renderExpand?.(row, i)}
            </td>
          </tr>
        )}
    </Fragment>
    );
  };
  const columnHeader = (col: TableColumn<Row>, rowSpan?: number) => (
    <th
      key={col.key}
      scope="col"
      rowSpan={rowSpan}
      {...pin(col.key)}
      data-column={sticky.keys.has(col.key) ? col.key : undefined}
      style={{ width: col.width, textAlign: tableColumnAlign(col), ...pin(col.key)?.style }}
      className={col.headerClass}
      aria-sort={
        col.sortable && sortable !== false
          ? state.sort.key === col.key
            ? state.sort.order === "asc"
              ? "ascending"
              : "descending"
            : "none"
          : undefined
      }
    >
      {col.sortable && sortable !== false ? (
        <button type="button" onClick={() => state.sortColumn(col)}>
          {col.label}
          <KjunIcon
            name={state.sort.key !== col.key ? "arrows-sort" : state.sort.order === "asc" ? "sort-ascending" : "sort-descending"}
            size={state.sort.key === col.key ? tokens.table.sortedIconSize : tokens.table.sortIconSize}
            className="kjun-table-sort-icon"
          />
        </button>
      ) : (
        col.label
      )}
    </th>
  );
  // The first cell always names a summary row; a first column with a value of its own shows both.
  const summaryRow = (rows: Row[], kind: "subtotal" | "total", key: string) => summary && (
    <tr key={key} className="kjun-table-summary" data-kind={kind}>
      {selectable && <td className="kjun-table-action-cell" {...pin(tableStickyColumns.select)} />}
      {visible.map((col, c) => {
        const value = summary(col, rows), shown = value !== null && value !== undefined && value !== "" && value !== false, pinned = pin(col.key);
        return <td key={col.key} {...pinned} style={{ textAlign: tableColumnAlign(col), ...pinned?.style }} data-numeric={col.type === "number" || col.align === "right" || undefined} data-date={col.type === "date" || col.type === "datetime" || undefined}>
          {c === 0 ? <><span className="kjun-table-summary-label">{kind === "total" ? m.tableTotal : m.tableSubtotal}</span>{shown && <> {value}</>}</> : shown ? value : null}
        </td>;
      })}
      {expandable && <td className="kjun-table-action-cell" />}
      {mover && <td className="kjun-table-action-cell" />}
    </tr>
  );
  // Each group is its own row group: a rowgroup header, its rows and (with two or more rows) a subtotal.
  const groupBodies = () => groups!.map((group) => {
    const open = !collapsed.includes(group.key), label = groupLabel(group);
    const { name, count, button } = tableGroupControls(m, label, group, state.groupAction);
    return (
      <tbody key={"group:" + group.key}>
        <tr className="kjun-table-group">
          <th scope="rowgroup" colSpan={span}>
            <span className="kjun-table-group-label" data-group-action={button ? "true" : undefined}>
              <KjunButton variant="ghost" size="xs" prefixIcon={open ? "chevron-down" : "chevron-right"} aria-expanded={open}
                ariaLabel={m.toggleGroup(name, open)} onClick={() => toggleGroup(group.key)} />
              <span className="kjun-table-group-name">{label}</span>
              <span className="kjun-table-group-count">{count}</span>
              {button && <KjunButton size="xs" variant="ghost" ariaLabel={button.ariaLabel}
                disabled={button.disabled} onClick={button.toggle}>{button.text}</KjunButton>}
            </span>
          </th>
        </tr>
        {open && group.rows.map((row) => bodyRow(row, state.rowIndex(row)))}
        {/* A one-row group's subtotal would only repeat that row. */}
        {group.rows.length > 1 && summaryRow(group.rows, "subtotal", "subtotal")}
      </tbody>
    );
  });
  // A sticky header marks itself once rows have scrolled under it: inside maxHeight, or under the page's own scroll.
  const [stuck, setStuck] = useState(false), table = useRef<HTMLTableElement>(null);
  const pageSticky = stickyHeader && maxHeight == null;
  useEffect(() => {
    if (!pageSticky) return;
    // Measured against the scroller the page actually scrolls in (an app shell), not only the viewport.
    const update = () => setStuck(stickyHeaderStuck(table.current, stickyOffset));
    update();
    // A resize or fewer rows can move the table out from under the header without a scroll.
    addEventListener("scroll", update, { passive: true, capture: true });
    addEventListener("resize", update, { passive: true });
    return () => { removeEventListener("scroll", update, { capture: true }); removeEventListener("resize", update); };
  }, [pageSticky, stickyOffset, state.rows.length, initialLoading]);
  // Sticky columns start where their header cell starts; measured again whenever the table changes size.
  const stickyKeys = [...sticky.keys].join();
  useLayoutEffect(() => {
    const node = table.current;
    if (!stickyKeys || !node) return void setOffsets({});
    const measure = () => setOffsets(previous => tableStickyOffsets(node, previous, sticky.keys));
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : undefined;
    observer?.observe(node);
    return () => observer?.disconnect();
  }, [stickyKeys]);
  // New rows can change column widths without resizing the table, so every render checks again (no update when unchanged).
  useLayoutEffect(() => { if (stickyKeys && table.current) setOffsets(previous => tableStickyOffsets(table.current!, previous, sticky.keys)); });
  return (
          <div className="kjun-table-scroll" style={{ maxHeight, visibility: skeletonHidden ? "hidden" : undefined }} aria-hidden={skeletonHidden || undefined}
            data-stuck={(stickyHeader && stuck) || undefined} data-page-sticky={pageSticky || undefined}
            data-sticky-columns={sticky.keys.size > 0 || undefined} data-scrolled-x={(sticky.keys.size > 0 && scrolledX) || undefined}
            onScroll={(stickyHeader && !pageSticky) || sticky.keys.size ? (event) => {
              if (stickyHeader && !pageSticky) setStuck(event.currentTarget.scrollTop > 0);
              if (sticky.keys.size) setScrolledX(event.currentTarget.scrollLeft > 0);
            } : undefined}>
            <table
              ref={table}
              className="kjun-table"
              aria-label={ariaLabel}
              data-compact={compact}
              data-hoverable={hoverable}
              data-striped={striped}
              data-edge-inset={edgeInset === "none" ? "none" : undefined}
              data-layout={layout === "fixed" ? "fixed" : undefined}
            >
              {/* A fixed layout reads widths from the first row; with grouped headers that row holds the groups, so the columns carry them. */}
              {layout === "fixed" && <colgroup>
                {selectable && <col className="kjun-table-action-cell" />}
                {visible.map((col) => <col key={col.key} style={{ width: col.width }} />)}
                {expandable && <col className="kjun-table-action-cell" />}
                {mover && <col className="kjun-table-action-cell kjun-table-reorder-cell" />}
              </colgroup>}
              <thead data-sticky={stickyHeader || undefined} style={stickyHeader ? { top: pageSticky ? stickyOffset : 0 } : undefined}>
                <tr>
                  {selectable && (
                    <th scope="col" className="kjun-table-action-cell" rowSpan={lone} {...pin(tableStickyColumns.select)} data-column={sticky.keys.size ? tableStickyColumns.select : undefined}>
                      <TableCheck
                        aria-label={m.selectAll}
                        checked={state.all}
                        // Nothing to select yet (first load, no rows, or every row locked by rowSelectable).
                        disabled={initialLoading || !state.selectableCount}
                        ref={(node) => {
                          if (node) node.indeterminate = state.some;
                        }}
                        onChange={event => {
                          // The browser clears mixed state before change, even when a controlled update is declined.
                          event.currentTarget.indeterminate = state.some;
                          state.toggleAll();
                        }}
                      />
                    </th>
                  )}
                  {headerRows ? headerRows.map((cell) => cell.kind === "column" ? columnHeader(cell.column, lone)
                    : <th key={cell.key} scope="colgroup" colSpan={cell.span} className="kjun-table-column-group">{cell.label}</th>)
                    : visible.map((col) => columnHeader(col))}
                  {/* Expansion sits at the row's end, so the checkbox is the only leading utility column. */}
                  {/* The utility headers draw nothing but still say what their column holds. */}
                  {expandable && <th scope="col" className="kjun-table-action-cell" rowSpan={lone}><span className="kjun-sr-only">{m.showDetails}</span></th>}
                  {mover && <th scope="col" className="kjun-table-action-cell kjun-table-reorder-cell" rowSpan={lone}><span className="kjun-sr-only">{m.tableReorderColumn}</span></th>}
                </tr>
                {headerRows && <tr>{headerRows.flatMap((cell) => cell.kind === "group" ? cell.columns.map((col) => columnHeader(col)) : [])}</tr>}
              </thead>
              {groups && !initialLoading && state.rows.length > 0 ? groupBodies() : <tbody>
                {initialLoading ? (
                  Array.from({ length: skeletonRows }, (_, i) => (
                    <tr key={i} aria-hidden="true">
                      {selectable && (
                        <td className="kjun-table-action-cell">
                          <KjunSkeleton type="block" height={tokens.table.selectionSize} width={tokens.table.selectionSize} />
                        </td>
                      )}
                      {visible.map((col) => (
                        <td key={col.key}>
                          <KjunSkeleton type="line" width={col.key === "actions" ? tokens.table.actionColumnWidth : "75%"}
                          />
                        </td>
                      ))}
                      {expandable && <td className="kjun-table-action-cell" />}
                      {mover && <td className="kjun-table-action-cell" />}
                    </tr>
                  ))
                ) : !state.rows.length ? (
                  <tr>
                    <td
                      colSpan={span}
                      className="kjun-table-empty"
                    >
                      {emptyContent || emptyText}
                    </td>
                  </tr>
                ) : (
                  state.rows.map(bodyRow)
                )}
              </tbody>}
              {summary && !initialLoading && state.rows.length > 0 && <tfoot>{summaryRow(state.rows, "total", "total")}</tfoot>}
            </table>
          </div>
  );
}
