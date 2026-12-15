import type { TableSort } from "@kjun-ui/tokens";

// Framework-free table rules shared by the React hook and the Vue composable.
export function getValue(row: object, key: string): unknown {
  return key
    .split(".")
    .reduce<unknown>(
      (value, part) =>
        value != null && typeof value === "object"
          ? (value as Record<string, unknown>)[part]
          : undefined,
      row
    );
}

const collators = new Map<string, Intl.Collator>();
const collator = (locale?: string) => {
  const key = locale ?? "";
  let found = collators.get(key);
  if (!found) collators.set(key, found = new Intl.Collator(locale, { numeric: true, sensitivity: "base" }));
  return found;
};
const empty = (value: unknown) => value == null || value === "" || (typeof value === "number" && Number.isNaN(value));
const time = (value: unknown) => value instanceof Date ? value.getTime() : NaN;

/**
 * One ascending order for every column: dates by time, numbers numerically, text by the locale with numbers inside it
 * ("item2" before "item10"), booleans false first. Empty values are left for the caller to put last.
 */
export function compareTableValues(x: unknown, y: unknown, locale?: string): number {
  if (x instanceof Date || y instanceof Date) {
    const a = time(x), b = time(y);
    if (!Number.isNaN(a) && !Number.isNaN(b)) return a - b;
  }
  if (typeof x === "number" && typeof y === "number") return x - y;
  if (typeof x === "boolean" && typeof y === "boolean") return Number(x) - Number(y);
  // A number and its text form ("10" and 9) compare as numbers when both read as one.
  if ((typeof x === "number" || typeof y === "number") && Number.isFinite(Number(x)) && Number.isFinite(Number(y))) return Number(x) - Number(y);
  return collator(locale).compare(String(x), String(y));
}

/** A column's own order for its cell values, replacing the shared one. */
export type TableCompare = (a: unknown, b: unknown) => number;

export function sortTableRows<Row extends object>(
  data: readonly Row[],
  sort: TableSort,
  { sortable = true, sortMode = "client", compare, locale }: { sortable?: boolean; sortMode?: "client" | "server"; compare?: TableCompare; locale?: string }
): readonly Row[] {
  if (!sortable || sortMode === "server" || !sort.key) return data;
  const direction = sort.order === "asc" ? 1 : -1;
  // Array#sort is stable, so equal values keep the data's order in both directions.
  return [...data].sort((a, b) => {
    const x = getValue(a, sort.key), y = getValue(b, sort.key);
    // Empty values sit at the end whichever way the column sorts.
    if (empty(x) || empty(y)) return empty(x) === empty(y) ? 0 : empty(x) ? 1 : -1;
    return direction * (compare ? compare(x, y) : compareTableValues(x, y, locale));
  });
}

export const tableRowKey = (row: object, rowKey: string, index = 0) =>
  (getValue(row, rowKey) ?? index) as string | number;

/** What tells rows apart for selection: the rowKey value, or the row object itself when it has none. */
export const tableRowIdentity = (row: object, rowKey: string): unknown => getValue(row, rowKey) ?? row;

const developmentMode = () => { try { return !!process.env.NODE_ENV && process.env.NODE_ENV !== "production"; } catch { return false; } };
let warnedKey = false;
function warnMissingKey(rows: readonly object[], rowKey: string) {
  if (warnedKey || !developmentMode() || !rows.length || getValue(rows[0], rowKey) != null) return;
  warnedKey = true;
  console.warn(`KJUN Table: rows have no "${rowKey}"; selection and expansion fall back to the row objects. Pass rowKey.`);
}

/** Rows the app lets the user select (rowSelectable); without the rule every row can be. */
export type TableRowSelectable<Row extends object> = ((row: Row) => boolean) | undefined;
const canSelect = <Row extends object>(rule: TableRowSelectable<Row>, row: Row) => !rule || rule(row);

/** all and some count only the rows that can be selected, so a locked row never keeps the header box from filling. */
export function tableSelection<Row extends object>(rows: readonly Row[], selected: readonly Row[], rowKey: string, selectable?: TableRowSelectable<Row>) {
  warnMissingKey(rows, rowKey);
  // One set per render instead of scanning the selection for every row.
  const chosen = new Set(selected.map(row => tableRowIdentity(row, rowKey)));
  const isSelected = (row: Row) => chosen.has(tableRowIdentity(row, rowKey));
  let count = 0, open = 0;
  for (const row of rows) if (canSelect(selectable, row)) { open++; if (isSelected(row)) count++; }
  const all = open > 0 && count === open;
  return { isSelected, isSelectable: (row: Row) => canSelect(selectable, row), all, some: count > 0 && !all, selectableCount: open };
}

export const toggleSelectedRow = <Row extends object>(selected: readonly Row[], row: Row, rowKey: string): Row[] => {
  const id = tableRowIdentity(row, rowKey);
  return selected.some((r) => tableRowIdentity(r, rowKey) === id)
    ? selected.filter((r) => tableRowIdentity(r, rowKey) !== id)
    : [...selected, row];
};

/**
 * The header checkbox: with every shown row selected it clears just those rows, otherwise it adds the shown rows
 * that are missing. Rows selected on other pages or outside the current search stay selected, and a row that cannot
 * be selected is neither added nor removed.
 */
export function toggleAllRows<Row extends object>(rows: readonly Row[], selected: readonly Row[], rowKey: string, all: boolean, selectable?: TableRowSelectable<Row>): Row[] {
  const open = rows.filter(row => canSelect(selectable, row));
  const shown = new Set(open.map(row => tableRowIdentity(row, rowKey)));
  if (all) return selected.filter(row => !shown.has(tableRowIdentity(row, rowKey)));
  const chosen = new Set(selected.map(row => tableRowIdentity(row, rowKey)));
  return [...selected, ...open.filter(row => !chosen.has(tableRowIdentity(row, rowKey)))];
}

/** Clearing the selection bar applies across pages. A current row's lock takes precedence over an older selected object. */
export function lockedTableRows<Row extends object>(selected: Row[], data: Row[], rowKey: string, selectable?: TableRowSelectable<Row>): Row[] {
  if (!selectable || !selected.length) return [];
  const latest = new Map(data.map(row => [tableRowIdentity(row, rowKey), row]));
  return selected.filter(row => !selectable(latest.get(tableRowIdentity(row, rowKey)) ?? row));
}

export interface TableGroupAction {
  count: number;
  all: boolean;
  disabled: boolean;
  toggle: () => void;
}

/** Use the filtered group's own rows, including a closed group. Reuse the table's selection lookup across groups. */
export function tableGroupAction<Row extends object>(
  selected: Row[], rowKey: string, isSelected: (row: Row) => boolean, isSelectable: (row: Row) => boolean, select: (next: Row[]) => void,
) {
  return (rows: Row[]): TableGroupAction => {
    let count = 0, open = 0, picked = 0;
    for (const row of rows) {
      const chosen = isSelected(row);
      if (chosen) count++;
      if (isSelectable(row)) { open++; if (chosen) picked++; }
    }
    const all = open > 0 && picked === open;
    return { count, all, disabled: !open, toggle: () => {
      if (open) select(toggleAllRows(rows, selected, rowKey, all, isSelectable));
    } };
  };
}

/**
 * An internal selection against new data: without pagination every row is in data, so a selected row that left it was
 * removed and drops out; the rows that stay take their latest object. With pagination the other pages' rows stay.
 */
export function reconcileSelection<Row extends object>(selected: readonly Row[], data: readonly Row[], rowKey: string, paged: boolean): Row[] {
  if (!selected.length) return selected as Row[];
  const latest = new Map<unknown, Row>();
  for (const row of data) latest.set(tableRowIdentity(row, rowKey), row);
  let changed = false;
  const next: Row[] = [];
  for (const row of selected) {
    const fresh = latest.get(tableRowIdentity(row, rowKey));
    if (fresh) { next.push(fresh); if (fresh !== row) changed = true; }
    else if (paged) next.push(row);
    else changed = true;
  }
  return changed ? next : selected as Row[];
}

/**
 * Shift+click on a row's checkbox: every selectable row from the last checkbox used (anchor) to this one, in the order
 * shown, takes the state the clicked row is turning to. Without an anchor among the rows it toggles the one row.
 */
export function selectRowRange<Row extends object>(order: readonly Row[], selected: readonly Row[], rowKey: string, anchor: unknown, target: Row, selectable?: TableRowSelectable<Row>): Row[] {
  const ids = order.map(row => tableRowIdentity(row, rowKey));
  const from = anchor === undefined ? -1 : ids.indexOf(anchor), to = ids.indexOf(tableRowIdentity(target, rowKey));
  if (from < 0 || to < 0) return toggleSelectedRow(selected, target, rowKey);
  const chosen = new Set(selected.map(row => tableRowIdentity(row, rowKey)));
  const on = !chosen.has(ids[to]);
  const span = order.slice(Math.min(from, to), Math.max(from, to) + 1).filter(row => canSelect(selectable, row));
  const spanIds = new Set(span.map(row => tableRowIdentity(row, rowKey)));
  if (!on) return selected.filter(row => !spanIds.has(tableRowIdentity(row, rowKey)));
  return [...selected, ...span.filter(row => !chosen.has(tableRowIdentity(row, rowKey)))];
}

/** A column's text alignment: its align, or right for numbers (dates and text start at the left). */
export const tableColumnAlign = (column: { align?: "left" | "center" | "right"; type?: string }) =>
  column.align ?? (column.type === "number" ? "right" : undefined);

/** The empty-table text: a search that left no rows says so, otherwise the app's emptyText. */
export const tableEmptyText = (search: string, emptyText: string, searchEmptyText: string | undefined, noSearchResults: (query: string) => string) =>
  search.trim() ? searchEmptyText ?? noSearchResults(search.trim()) : emptyText;

/**
 * searchMode="client": the rows whose searched fields contain the query, ignoring case. Fields are searchKeys, or every
 * column's key; a blank query keeps every row.
 */
export function filterTableRows<Row extends object>(rows: readonly Row[], query: string, keys: readonly string[], locale?: string): readonly Row[] {
  const needle = query.trim().toLocaleLowerCase(locale);
  if (!needle) return rows;
  return rows.filter(row => keys.some(key => {
    const value = getValue(row, key);
    return value != null && typeof value !== "object" && String(value).toLocaleLowerCase(locale).includes(needle);
  }));
}

/** Each row's position in the sorted rows, so grouped bodies need not search for it. */
export const tableRowIndex = <Row extends object>(rows: readonly Row[]) => {
  const positions = new Map<Row, number>();
  rows.forEach((row, index) => positions.set(row, index));
  return (row: Row) => positions.get(row) ?? -1;
};

export const toggleExpandedRow = (expanded: readonly (string | number)[], id: string | number, single: boolean) =>
  expanded.includes(id) ? expanded.filter((v) => v !== id) : [...(single ? [] : expanded), id];

/** A row's name for its checkbox: the title column's text ("행 선택 한빛테크"), or its position when that is not text. */
export function tableRowLabel(row: object, titleKey: string | undefined, index: number): string | number {
  const value = titleKey ? getValue(row, titleKey) : undefined;
  return typeof value === "string" && value.trim() ? value : typeof value === "number" ? value : index + 1;
}

/** The column that names a row: the card title, or the first column. */
export const tableTitleKey = (props: { cardTitle?: string | null; columns: readonly { key: string }[] }) => props.cardTitle || props.columns[0]?.key;

/** A group's drawn name without renderGroupLabel: its value, or "-" for an empty one. */
export const tableGroupText = (value: unknown) => value == null || value === "" ? "-" : String(value);

/** The scroller a page-level sticky header sticks under: the nearest scrolling ancestor, or the viewport (null). */
export function stickyScroller(element: Element | null): Element | null {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}
/** Whether rows have scrolled under a page-level sticky header, measured against its own scroller. */
export function stickyHeaderStuck(table: Element | null, offset: number) {
  if (!table) return false;
  const rect = table.getBoundingClientRect(), scroller = stickyScroller(table);
  const top = (scroller ? scroller.getBoundingClientRect().top : 0) + offset;
  return rect.top < top && rect.bottom > top;
}
