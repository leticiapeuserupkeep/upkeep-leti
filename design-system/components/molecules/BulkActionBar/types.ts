import type { CSSProperties, ReactNode } from 'react';
import type { ComboboxFilter, ComboboxLabels } from '../Combobox/types';
import type { SelectOption } from '../Select/types';

/**
 * An action that asks for a value (status, assignee, team): clicking it opens
 * the list right under the button instead of a modal. Pick one option and
 * `onSelect` runs.
 */
export interface BulkActionPicker {
  options: SelectOption[];
  /** Filter next to the search box (type of assignee, etc.). */
  filter?: ComboboxFilter;
  /** Localized search texts. */
  labels?: ComboboxLabels;
  onSelect: (value: string) => void;
  /** Search handled by you (API): filtering is yours, pair with `loading`. */
  onSearchChange?: (query: string) => void;
  loading?: boolean;
  /** Load the options when the list opens. */
  onOpenChange?: (open: boolean) => void;
}

export interface BulkAction {
  key: string;
  /** Text of the button. Use a string so it can name the picker. */
  label: ReactNode;
  /** Replaces the button with your own control (rare). */
  render?: ReactNode;
  'data-testid'?: string;
  /** Runs when the action has nothing to ask (Deactivate, Delete). */
  onClick?: () => void;
  /** Opens a list instead of a modal. Wins over `onClick`. */
  picker?: BulkActionPicker;
  /** Red in the "More" menu. */
  destructive?: boolean;
  disabled?: boolean;
  /** Icon in the "More" menu rows. */
  icon?: ReactNode;
}

export interface BulkActionBarLabels {
  /** "2 selected" */
  selected?: (count: number) => string;
  more?: string;
  clear?: string;
}

export interface BulkActionBarProps {
  /** How many rows are selected. The bar is not drawn at 0 (unless there is a `message`). */
  count: number;
  actions: BulkAction[];
  /** Clears the selection (the x). */
  onClear: () => void;
  /**
   * Actions shown as buttons; the rest go in "More". Pickers in "More" open
   * as a short submenu without search.
   * @default 3
   */
  maxVisible?: number;
  /**
   * `floating`: fixed, centered at the bottom of the window (default).
   * `static`: in the flow, for a container you position yourself.
   */
  placement?: 'floating' | 'static';
  /**
   * Replaces the count and actions with a status text ("Deleting 5 items…").
   * The x is hidden while it shows.
   */
  message?: ReactNode;
  /** Small line above the bar ("All 25 on this page are selected. Select all 140"). */
  banner?: ReactNode;
  /** Test id of the ··· (More) icon button. @default `${data-testid}-more` */
  moreTestId?: string;
  labels?: BulkActionBarLabels;
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
}
