import type { CSSProperties, ReactNode } from 'react';
import type {
  ChoiceLabelPosition,
  ChoiceSize,
} from '../../utilities/ChoiceRow';

export type RadioSize = ChoiceSize;

export interface RadioOption {
  value: string;
  label: ReactNode;
  /** Second line under the label, subtle. */
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  /** The choices. Or pass `RadioGroupItem` children for a custom layout. */
  options?: RadioOption[];
  children?: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** @default 'vertical' */
  orientation?: 'vertical' | 'horizontal';
  /** sm 14 · md 16 · lg 20px circle, with 12 · 14 · 16px text. @default 'md' */
  size?: RadioSize;
  /** @default 'right' */
  labelPosition?: ChoiceLabelPosition;
  disabled?: boolean;
  required?: boolean;
  /** Red borders. Inside a `Field`, follows its `error`. */
  invalid?: boolean;
  name?: string;
  /** Needed without a `Field` label. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
}

export interface RadioGroupItemProps {
  value: string;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  'data-testid'?: string;
}
