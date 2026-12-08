import type { CSSProperties, ReactNode } from 'react';
import type {
  ChoiceLabelPosition,
  ChoiceSize,
} from '../../utilities/ChoiceRow';

export type CheckboxSize = ChoiceSize;
export type CheckedState = boolean | 'indeterminate';

export interface CheckboxProps {
  /** Controlled state. `'indeterminate'` for "some of the items below". */
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: CheckedState) => void;
  /** Text next to the box; clicking it toggles the box. */
  label?: ReactNode;
  /** Second line under the label, subtle. */
  description?: ReactNode;
  /** @default 'right' */
  labelPosition?: ChoiceLabelPosition;
  /** sm 14 · md 16 · lg 20px box, with 12 · 14 · 16px text. @default 'md' */
  size?: CheckboxSize;
  disabled?: boolean;
  required?: boolean;
  /** Red border (a required box left unchecked). */
  invalid?: boolean;
  name?: string;
  value?: string;
  id?: string;
  /** Needed when there is no `label` (a table row checkbox). */
  'aria-label'?: string;
  'aria-describedby'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
}
