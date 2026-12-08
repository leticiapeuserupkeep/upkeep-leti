import type { ReactNode } from 'react';
import type { FieldSize } from '../../utilities/FieldShell';

export type FieldLabelPosition = 'top' | 'left';

export interface FieldProps {
  /** Visible label. Always present: a placeholder is not a label. */
  label: ReactNode;
  /**
   * `top` (default) stacks label, control and message. `left` puts the
   * label in a column beside the control, for dense settings and detail
   * forms; the message stays under the control.
   */
  labelPosition?: FieldLabelPosition;
  /** Width of the label column when `labelPosition="left"`. Default 160px. */
  labelWidth?: string;
  /** Control after the label, e.g. an info icon with a tooltip. */
  labelAccessory?: ReactNode;
  /** Helper text under the control: 12px, subtle. Hidden while `error` shows. */
  hint?: ReactNode;
  /** Error text under the control: 12px, red. Also turns the control red. */
  error?: ReactNode;
  /** Red asterisk after the label; DS controls also get required/aria-required. */
  required?: boolean;
  /** Field size on the shared scale; scales the label (sm L3, md L2, lg/xl L1). */
  size?: FieldSize;
  /** id of the control. Generated when omitted. */
  id?: string;
  /** The control: Input, SearchField, Select, TextArea, a radio group… */
  children: ReactNode;
  /** Prefix for `-required`, `-message` test ids. */
  'data-testid'?: string;
  className?: string;
}
