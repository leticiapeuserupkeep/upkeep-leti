import type { ReactNode } from 'react';
import type { FieldSize } from '../../utilities/FieldShell';
import type { ComboboxLabels } from '../Combobox/types';

/**
 * Last row of a list, fixed under the options (it does not scroll): a blue
 * text button to create what is missing, e.g. "Add asset". Use it in forms
 * that let the person create the record on the spot; not in filters or search.
 * Only pass it when that flow exists in the product.
 */
export interface AddAction {
  /** "Add asset", "Add location". */
  label: string;
  /** Runs after the list closes. */
  onClick: () => void;
}

export interface SelectOption {
  value: string;
  label: string;
  /** Decorative icon before the label, in the list and in the field. */
  icon?: ReactNode;
  /**
   * Second line under the label, 12px subtle: where or what it is (an
   * asset's location, a user's email). Shown in the list only.
   */
  description?: string;
  /** Content at the right of the option: a badge, a count, a shortcut. List only. */
  trailing?: ReactNode;
  disabled?: boolean;
  /**
   * Category the Combobox `filter` narrows by (e.g. "internal", "providers").
   * Ignored elsewhere.
   */
  category?: string;
}

export interface SelectOptionGroup {
  label: string;
  options: SelectOption[];
}

export interface SelectProps {
  /** Options, flat or in labeled groups. */
  options: Array<SelectOption | SelectOptionGroup>;
  /** Controlled value. Pair with `onValueChange`. */
  value?: string;
  /** Starting value when uncontrolled. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Text shown while nothing is selected. */
  placeholder?: string;
  /** Field size on the shared scale. Inside a `Field`, defaults to its size. */
  size?: FieldSize;
  /** Red border and glow. Inside a `Field`, follows its `error`. */
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Form field name; a hidden native select carries the value. */
  name?: string;
  /** Inside a `Field` the id comes from it. */
  id?: string;
  /** Decorative icon before the value. */
  leadingIcon?: ReactNode;
  /** Needed when there is no visible label (no `Field`). */
  'aria-label'?: string;
  'aria-describedby'?: string;
  'data-testid'?: string;
  className?: string;
  style?: React.CSSProperties;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Search box on top of the list. `'auto'` turns it on past 10 options
   * (flat lists only). @default 'auto'
   */
  searchable?: boolean | 'auto';
  /** Localized search texts ("Search", "No results"). English by default. */
  searchLabels?: Pick<ComboboxLabels, 'search' | 'noResults'>;
  /** Fixed last row to create a new option ("Add asset"). Off by default. */
  addAction?: AddAction;
}
