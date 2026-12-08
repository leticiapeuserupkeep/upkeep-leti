import type { CSSProperties, ReactNode } from 'react';

/** sm: 40px header / 44px rows (dense, panels) · md: 48px header / 60px rows (pages, as the work order list). */
export type DataTableSize = 'sm' | 'md';
export type SortDirection = 'asc' | 'desc';

export interface SortState {
  columnId: string;
  direction: SortDirection;
}

export type ColumnAlign = 'start' | 'center' | 'end';

export interface DataTableColumn<T> {
  /** Stable id: used for sorting, widths and `data-testid`s. */
  id: string;
  /** Header label. */
  header: ReactNode;
  /** The label is only for screen readers (the row menu column): nothing shows in the header. */
  hideHeader?: boolean;
  /** The value for sorting, and for the default text cell when `cell` is not given. */
  accessor?: (row: T) => unknown;
  /** Renders the cell. Use the DataTable cells (TextCell, TagListCell, …) for consistency. */
  cell?: (row: T, rowIndex: number) => ReactNode;
  /** Starting width in px. @default 180 (actions 56) */
  width?: number;
  /** @default 80 */
  minWidth?: number;
  /** @default 640 */
  maxWidth?: number;
  /** Sort by clicking the header. @default true when `accessor` or `sortFn` is set */
  sortable?: boolean;
  /** Custom comparer for client-side sorting (asc). */
  sortFn?: (a: T, b: T) => number;
  /** Drag the header edge to resize. @default true (false for the actions column) */
  resizable?: boolean;
  /** @default 'start' ('end' for actions) */
  align?: ColumnAlign;
  /**
   * Keep the column in view while scrolling sideways. The first column is
   * pinned left by default; a column with `pin: 'right'` (the row menu) stays
   * at the right edge.
   */
  pin?: 'left' | 'right';
}

export interface DataTableGroup<T> {
  id: string;
  /** Group header: a label, usually a name or a status. */
  label: ReactNode;
  rows: T[];
  /** @default false */
  defaultCollapsed?: boolean;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  /** The rows. Use `groups` instead to show collapsible sections. */
  rows?: T[];
  /** Rows split in collapsible sections (each with a header row and a count). */
  groups?: DataTableGroup<T>[];
  getRowId: (row: T) => string;
  /** @default 'md' */
  size?: DataTableSize;
  /** `surface` ✦: white card with border and radius 8. `ghost`: no card (inside another surface). */
  variant?: 'surface' | 'ghost';

  /** Sorting, controlled. Without `onSortChange` the table sorts its rows itself. */
  sort?: SortState | null;
  defaultSort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;
  /** The rows already come sorted (server-side): only report the change. @default false */
  manualSort?: boolean;

  /** Shows a checkbox column (pinned) with select all. */
  selectable?: boolean;
  selectedRowIds?: string[];
  defaultSelectedRowIds?: string[];
  onSelectedRowIdsChange?: (ids: string[]) => void;

  /** Clicking a row (not on a control inside it). */
  onRowClick?: (row: T) => void;

  /** Column widths by id, controlled (for saving a user's layout). */
  columnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;

  /** The first column stays in view when scrolling sideways. @default true */
  pinFirstColumn?: boolean;

  /** Shows skeleton rows. */
  loading?: boolean;
  /** @default 5 */
  loadingRows?: number;
  /** Shown when there are no rows (use the DS EmptyState, size sm). */
  emptyState?: ReactNode;

  /** Scrolls inside with a sticky header past this height. */
  maxHeight?: number | string;

  /**
   * Rows that open to show more information (a description, sub-items, a
   * history). Adds a chevron column after the checkbox; the detail shows in a
   * full-width row under the row.
   */
  renderExpandedRow?: (row: T) => ReactNode;
  /** Rows without detail show no chevron. @default every row expands */
  /**
   * Where the chevron column goes: `'after-select'` (after the checkbox) or
   * `'start'` (before it). @default 'after-select'
   */
  expanderPosition?: 'after-select' | 'start';
  isRowExpandable?: (row: T) => boolean;
  expandedRowIds?: string[];
  defaultExpandedRowIds?: string[];
  onExpandedRowIdsChange?: (ids: string[]) => void;

  /**
   * Actions for the selected rows (buttons). With rows selected, a bar with
   * "N selected", these actions and "Clear" replaces the title bar.
   */
  bulkActions?:
    | ReactNode
    | ((ctx: {
        selectedIds: string[];
        clearSelection: () => void;
      }) => ReactNode);

  /** Card title: with it the table gets a header bar. */
  title?: ReactNode;
  /** Shows the row count next to the title. @default true when `title` is set */
  showCount?: boolean;
  /** Actions at the right of the title bar (buttons, a menu). */
  headerActions?: ReactNode;

  /** Names the table for screen readers when there is no `title`. */
  'aria-label'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
  /** Labels for the built-in controls. */
  labels?: Partial<DataTableLabels>;
}

export interface DataTableLabels {
  selectAll: string;
  selectRow: string;
  expand: string;
  collapse: string;
  expandRow: string;
  collapseRow: string;
  clearSelection: string;
  selectedCount: (count: number) => string;
  resizeColumn: string;
  sortAscending: string;
  sortDescending: string;
}
