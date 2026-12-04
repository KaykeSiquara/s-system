import { useId, type ReactNode } from "react";
import { cx } from "../internal/cx";

export type SortDirection = "ascending" | "descending";

export interface Column<Row> {
  readonly key: string;
  readonly header: string;
  /** Defaults to `String(row[key])`. */
  readonly cell?: (row: Row) => ReactNode;
  readonly align?: "start" | "end";
  readonly sortable?: boolean;
  /** Shown as the card's heading on narrow containers. One column at most. */
  readonly primary?: boolean;
}

export interface TableSort {
  readonly key: string;
  readonly direction: SortDirection;
}

export interface TableProps<Row> {
  /** Required: it names the table for screen readers and says what it holds. */
  readonly caption: ReactNode;
  /** Hides the caption visually; it is still read. */
  readonly captionHidden?: boolean;
  readonly columns: readonly Column<Row>[];
  readonly rows: readonly Row[];
  readonly rowKey: (row: Row) => string;
  readonly sort?: TableSort;
  readonly onSortChange?: (sort: TableSort) => void;
  readonly empty?: ReactNode;
  readonly className?: string;
  readonly labels?: Partial<TableLabels>;
}

export interface TableLabels {
  /** Label of the sort picker shown in the card layout, where the headers are hidden. */
  readonly sortBy: string;
  readonly direction: (header: string, direction: SortDirection) => string;
}

export const defaultTableLabels: TableLabels = {
  sortBy: "Sort by",
  direction: (header, direction) => `${header}, ${direction === "ascending" ? "lowest first" : "highest first"}`,
};

/**
 * A dense table that turns into cards when its container, not the window,
 * is narrow, so it works in a sidebar as well as a full page.
 *
 * Two decisions:
 *
 * The rows carry explicit ARIA table roles. Changing a table's `display` for
 * the card layout makes some browsers drop the table semantics, and the
 * roles put them back.
 *
 * In the card layout each value needs its column name next to it. That name
 * is a real element hidden from assistive technology, not CSS generated
 * content, because generated content is read by some screen readers and the
 * cell's column header is already announced.
 */
export function Table<Row>({
  caption,
  captionHidden = false,
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  empty = "Nothing to show.",
  className,
  labels: overrides,
}: TableProps<Row>) {
  const labels = { ...defaultTableLabels, ...overrides };
  const sortId = useId();
  const read = (row: Row, column: Column<Row>) =>
    column.cell ? column.cell(row) : String((row as Record<string, unknown>)[column.key] ?? "");
  const sortable = onSortChange ? columns.filter((c) => c.sortable) : [];

  return (
    <div className={cx("ss-table", className)}>
      {sortable.length ? (
        // Only displayed in the card layout, where the column headers are hidden.
        <div className="ss-table__sort-picker">
          <label htmlFor={sortId}>{labels.sortBy}</label>
          <span className="ss-select">
            <select
              id={sortId}
              className="ss-input ss-select__control"
              value={sort ? `${sort.key}:${sort.direction}` : ""}
              onChange={(event) => {
                const [key, direction] = event.target.value.split(":") as [string, SortDirection];
                onSortChange?.({ key, direction });
              }}
            >
              {sort ? null : <option value="" />}
              {sortable.flatMap((column) =>
                (["ascending", "descending"] as const).map((direction) => (
                  <option key={`${column.key}:${direction}`} value={`${column.key}:${direction}`}>
                    {labels.direction(column.header, direction)}
                  </option>
                )),
              )}
            </select>
            <span className="ss-select__chevron" aria-hidden="true" />
          </span>
        </div>
      ) : null}
      <table role="table" className="ss-table__table">
        <caption className={cx("ss-table__caption", captionHidden && "ss-visually-hidden")}>{caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => {
              const direction = sort?.key === column.key ? sort.direction : undefined;
              return (
                <th
                  key={column.key}
                  role="columnheader"
                  scope="col"
                  data-align={column.align}
                  aria-sort={column.sortable ? (direction ?? "none") : undefined}
                >
                  {column.sortable && onSortChange ? (
                    <button
                      type="button"
                      className="ss-table__sort"
                      onClick={() =>
                        onSortChange({
                          key: column.key,
                          direction: direction === "ascending" ? "descending" : "ascending",
                        })
                      }
                    >
                      {column.header}
                      <span className="ss-table__sort-icon" aria-hidden="true">
                        {direction === "ascending" ? "▲" : direction === "descending" ? "▼" : "↕"}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.length === 0 ? (
            <tr role="row">
              <td role="cell" colSpan={columns.length} className="ss-table__empty">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} role="row">
                {columns.map((column) => (
                  <td key={column.key} role="cell" data-align={column.align} data-primary={column.primary || undefined}>
                    {column.primary ? null : (
                      <span className="ss-table__label" aria-hidden="true">
                        {column.header}
                      </span>
                    )}
                    <span className="ss-table__value">{read(row, column)}</span>
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
