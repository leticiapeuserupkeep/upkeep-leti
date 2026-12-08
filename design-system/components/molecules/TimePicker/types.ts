import type { CSSProperties, ReactNode } from 'react';
import type { FieldSize } from '../../utilities/FieldShell';

/** A time of day as "HH:mm" (24h), e.g. "14:30". */
export type TimeValue = string;
export type TimeRange = [TimeValue | null, TimeValue | null];

export interface TimePickerLabels {
  from?: string;
  to?: string;
  clear?: string;
  done?: string;
}

interface Base {
  placeholder?: string;
  /** Field size on the shared scale. Inside a `Field`, its size. @default 'md' */
  size?: FieldSize;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  /** Minutes between times in the list. @default 15 */
  step?: number;
  /** Shows the clear (X) in the field and "Clear" in the panel. @default true */
  clearable?: boolean;
  /** BCP 47 locale for the text ("2:30 PM" / "14:30"). @default the browser's */
  locale?: string;
  labels?: TimePickerLabels;
  leadingIcon?: ReactNode;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
  defaultOpen?: boolean;
}

export interface TimePickerSingleProps extends Base {
  /** `time` one time · `range` from–to. @default 'time' */
  mode?: 'time';
  value?: TimeValue | null;
  defaultValue?: TimeValue | null;
  onChange?: (value: TimeValue | null) => void;
}

export interface TimePickerRangeProps extends Base {
  mode: 'range';
  value?: TimeRange;
  defaultValue?: TimeRange;
  onChange?: (value: TimeRange) => void;
}

export type TimePickerProps = TimePickerSingleProps | TimePickerRangeProps;
