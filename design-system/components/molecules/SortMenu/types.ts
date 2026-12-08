export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  /** Field key, e.g. "dueDate". */
  value: string;
  label: string;
}

/** The active sort, or `null` when the list is not sorted. */
export type SortValue = { key: string; direction: SortDirection } | null;

export interface SortMenuLabels {
  /** Trigger text while nothing is sorted. @default 'Sort' */
  sort?: string;
  /** Prefix of the trigger text while sorted: "Sort: Due date". @default 'Sort' */
  sortBy?: string;
  /** Accessible names of the arrow on the selected row. */
  ascending?: string;
  descending?: string;
}

export interface SortMenuProps {
  options: SortOption[];
  value: SortValue;
  onValueChange: (value: SortValue) => void;
  labels?: SortMenuLabels;
  disabled?: boolean;
  'data-testid'?: string;
}
