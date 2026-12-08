import type { ReactNode } from 'react';
import type { InputProps } from '../../atoms/Input/types';
import type { FieldLabelPosition } from '../Field/types';

export interface FormFieldProps
  extends Omit<InputProps, 'invalid' | 'required'> {
  /** Visible label, above the input (default) or to its left. */
  label: string;
  /** `top` (default) or `left`, for dense settings and detail forms. */
  labelPosition?: FieldLabelPosition;
  /** Label column width when `labelPosition="left"`. Default 160px. */
  labelWidth?: string;
  /** Optional control rendered after the label (e.g. info tooltip). */
  labelAccessory?: ReactNode;
  /** Helper text under the input: 12px, subtle. Hidden while `error` shows. */
  hint?: string;
  /** Error under the input: 12px, red; the input gets a red border and glow. */
  error?: string;
  /**
   * Shows a red asterisk after the label and sets `required` / `aria-required`
   * on the input. Pair with form `noValidate` when custom validation messages
   * should replace browser popups (e.g. Login).
   */
  required?: boolean;
  'data-testid'?: string;
}
