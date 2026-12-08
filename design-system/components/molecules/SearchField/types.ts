import type { InputProps } from '../../atoms/Input/types';

export interface SearchFieldProps
  extends Omit<
    InputProps,
    'type' | 'leadingIcon' | 'trailing' | 'value' | 'defaultValue'
  > {
  /** Controlled value. Pair with `onValueChange`. */
  value?: string;
  /** Starting value when uncontrolled. */
  defaultValue?: string;
  /**
   * Called with the new text when it changes, when it is cleared, and on
   * Escape. Waits `debounceMs` after the last keystroke when set; clearing
   * always fires right away.
   */
  onValueChange?: (value: string) => void;
  /** Delay before `onValueChange` while typing, e.g. 300 for API searches. */
  debounceMs?: number;
  /** Called after the clear button or Escape empties the field. */
  onClear?: () => void;
  /** There is no visible label, so screen readers need one. */
  'aria-label': string;
  /** Accessible label for the clear button (localized). */
  clearLabel: string;
}
