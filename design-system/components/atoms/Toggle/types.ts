import type { CSSProperties, ReactNode } from 'react';
import type {
  ChoiceLabelPosition,
  ChoiceSize,
} from '../../utilities/ChoiceRow';

/** `small` / `base` / `large` are legacy names for sm / md / lg. */
export type ToggleSize = ChoiceSize | 'small' | 'base' | 'large';

export interface ToggleProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Text next to the switch; clicking it toggles. */
  label?: ReactNode;
  /** Second line under the label, subtle. */
  description?: ReactNode;
  /** Settings lists usually put the label left. @default 'right' */
  labelPosition?: ChoiceLabelPosition;
  /** sm 28×16 · md 36×20 · lg 44×24, with 12 · 14 · 16px text. @default 'md' */
  size?: ToggleSize;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  id?: string;
  /** Needed when there is no `label`. */
  'aria-label'?: string;
  'aria-describedby'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
}
