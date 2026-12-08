import type { InputHTMLAttributes, ReactNode } from 'react';
import type { FieldSize } from '../../utilities/FieldShell';

/** Shared field size scale: sm 24 · md 32 · lg 40 · xl 48 (no xs). */
export type InputSize = FieldSize;

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Control height on the shared scale. Defaults to `md` (32px). */
  size?: InputSize;
  /** Decorative icon before the text (aria-hidden). */
  leadingIcon?: ReactNode;
  /**
   * Content after the text, usually an `IconButton` (clear, show password,
   * copy). Use the IconButton size one step below the input:
   * sm → xs, md → sm, lg → md, xl → lg.
   */
  trailing?: ReactNode;
  /** Error state: red border and `aria-invalid`. */
  invalid?: boolean;
  'data-testid'?: string;
}
