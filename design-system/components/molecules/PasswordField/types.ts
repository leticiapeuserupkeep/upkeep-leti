import type { FormFieldProps } from '../FormField/types';

export interface PasswordFieldProps
  extends Omit<FormFieldProps, 'type' | 'labelAccessory' | 'trailing'> {
  /** Accessible label for the show-password toggle when the value is hidden. */
  showPasswordLabel: string;
  /** Accessible label for the hide-password toggle when the value is visible. */
  hidePasswordLabel: string;
}
