import type { DataTableLabels, DataTableSize } from './types';

/**
 * Row and header heights. md follows the work order list (48px header, 60px
 * rows); sm is for panels and dense tables.
 */
export const DATA_TABLE_SIZE: Record<
  DataTableSize,
  {
    header: number;
    row: number;
    paddingX: string;
    fontSize: string;
    lineHeight: string;
  }
> = {
  sm: {
    header: 40,
    row: 44,
    paddingX: 'var(--space-sm)', // 12px
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
  },
  md: {
    header: 48,
    row: 60,
    paddingX: 'var(--space-md)', // 16px
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
  },
};

export const DEFAULT_COLUMN_WIDTH = 180;
export const ACTIONS_COLUMN_WIDTH = 56;
export const SELECT_COLUMN_WIDTH = 48;
export const EXPAND_COLUMN_WIDTH = 40;
/** Checkbox and chevron sharing one column. */
export const LEAD_COLUMN_WIDTH = 64;
export const MIN_COLUMN_WIDTH = 80;
export const MAX_COLUMN_WIDTH = 640;
/** Arrow keys on a resize handle move it by this much. */
export const RESIZE_KEY_STEP = 16;

/** Icons in table cells never grow past this. */
export const CELL_ICON_MAX = 18;

/** Tags, chips and badges shown in a cell before "+N". */
export const DEFAULT_VISIBLE_TAGS = 2;

export const DEFAULT_LABELS: DataTableLabels = {
  selectAll: 'Select all rows',
  selectRow: 'Select row',
  expand: 'Expand',
  collapse: 'Collapse',
  expandRow: 'Show details',
  collapseRow: 'Hide details',
  clearSelection: 'Clear',
  selectedCount: (count) => `${count} selected`,
  resizeColumn: 'Resize column',
  sortAscending: 'Sorted ascending',
  sortDescending: 'Sorted descending',
};
