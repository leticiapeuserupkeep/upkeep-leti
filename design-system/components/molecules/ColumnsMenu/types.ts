export interface ColumnsMenuItem {
  /** Stable key of the column. */
  key: string;
  label: string;
  /** Shown in the list. */
  visible: boolean;
  /** Always shown and cannot be hidden (the id column). Can still be moved. */
  locked?: boolean;
}

export interface ColumnsMenuLabels {
  /** Trigger text. @default 'Columns' */
  columns?: string;
  /** Accessible name of the panel. @default 'Columns' */
  panel?: string;
  /** Accessible name of a row's drag handle; gets the column label. @default (label) => `Move ${label}` */
  move?: (label: string) => string;
}

export interface ColumnsMenuProps {
  /** Every column, in order, with whether it is shown. */
  value: ColumnsMenuItem[];
  /** Called with the new list when a column is shown, hidden or moved. */
  onValueChange: (value: ColumnsMenuItem[]) => void;
  labels?: ColumnsMenuLabels;
  disabled?: boolean;
  'data-testid'?: string;
}
