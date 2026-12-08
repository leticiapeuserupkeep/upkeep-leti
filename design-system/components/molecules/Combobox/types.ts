import type { ReactElement, CSSProperties, ReactNode, RefObject } from 'react';
import type { FieldSize } from '../../utilities/FieldShell';
import type { AddAction, SelectOption } from '../Select/types';

/** Same shape as Select options: icon, two-line description, trailing. */
export type ComboboxOption = SelectOption;

/** Localized text. English defaults; pass translations from the screen. */
export interface ComboboxLabels {
  /** Placeholder and accessible name of the search box. */
  search?: string;
  /** Shown when the search matches nothing. */
  noResults?: string;
  /** Shown while `loading`. */
  loading?: string;
  selectAll?: string;
  clear?: string;
  /** Accessible name of the x that empties the search box. */
  clearSearch?: string;
  /** Accessible name of a row's grip when `reorderable`. @default (label) => `Move ${label}` */
  move?: (label: string) => string;
  /** Nothing picked: "12 results" */
  results?: (count: number) => string;
  /** Some of the results picked: "3 of 12 selected" */
  selected?: (count: number, total: number) => string;
  /** Every result picked: "All 12 selected" */
  allSelected?: (total: number) => string;
  /** Picked values the search hides: "+2 not shown" */
  hidden?: (count: number) => string;
}

/**
 * A filter next to the search box (replaces tabs like All / Internal /
 * Providers): picks one category and narrows the list to options whose
 * `category` matches. "All" (value `''`) shows everything.
 */
export interface ComboboxFilter {
  /** Accessible name of the filter ("Type"). */
  label: string;
  /** Categories to pick from, matched against `option.category`. */
  options: Array<{ value: string; label: string }>;
  /** Text of the entry that clears the filter. @default 'All' */
  allLabel?: string;
  /** Controlled category (`''` = all). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface ComboboxBaseProps {
  options: ComboboxOption[];
  /** Text in the field while nothing is selected. */
  placeholder?: string;
  /** Field size on the shared scale. Inside a `Field`, defaults to its size. */
  size?: FieldSize;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  /** Decorative icon before the value in the field. */
  leadingIcon?: ReactNode;
  /**
   * Muted text before the value, for toolbar filters: "Technicians:" then
   * the choice (or the placeholder, e.g. "All").
   */
  valuePrefix?: ReactNode;
  /**
   * Called as the search text changes. When set, filtering is yours (e.g. an
   * API search; debounce there). Without it, options filter locally by label
   * and description.
   */
  onSearchChange?: (query: string) => void;
  /** Shows the loading row (async search). */
  loading?: boolean;
  /**
   * Replaces the field with your own trigger, such as a `FilterChip`. It
   * receives the chosen labels and whether the list is open. The list, search
   * box, checkboxes and keyboard stay the same.
   */
  renderTrigger?: (state: { labels: string[]; open: boolean }) => ReactElement;
  labels?: ComboboxLabels;
  /** Filter next to the search box (category). Off by default. */
  filter?: ComboboxFilter;
  /** Which side of the field the list opens on. @default 'bottom' */
  side?: 'top' | 'bottom';
  /**
   * Anchors the list to this element instead of the field (e.g. a toolbar the
   * trigger lives in), so it opens attached to it, left edges aligned.
   */
  anchorRef?: RefObject<HTMLElement | null>;
  /** Fixed width of the list (px or CSS). Needed with `anchorRef`. */
  panelWidth?: number | string;
  /** Search box on top. Turn off for short lists (a columns picker). @default true */
  searchable?: boolean;
  /** Fixed last row to create a new option ("Add asset"). Off by default. */
  addAction?: AddAction;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
  defaultOpen?: boolean;
  /** Called when the list opens or closes (load options on open). */
  onOpenChange?: (open: boolean) => void;
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  /** Pick many: checkboxes, "Select all" / "Clear", the list stays open. */
  multiple: true;
  /**
   * The bar under the search with the select-all checkbox, the "3 of 12 selected"
   * counter and Clear. Turn off for short lists. @default true
   */
  showSummary?: boolean;
  /**
   * A grip on each row to drag it (or focus it, Space and the arrows). The
   * order lives in `options`: keep it in the screen and reorder it in `onReorder`.
   * Not available while the list is searched or filtered. @default false
   */
  reorderable?: boolean;
  /** The values in their new order, after a drag. */
  onReorder?: (values: string[]) => void;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;
