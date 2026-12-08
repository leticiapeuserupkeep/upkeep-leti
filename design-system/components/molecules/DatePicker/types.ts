import type { CSSProperties, ReactNode } from 'react';
import type { FieldSize } from '../../utilities/FieldShell';

export type DateRange = [Date | null, Date | null];

export interface DatePickerPreset {
  label: string;
  /** For a range: [start, end]. For a date: the date. */
  value: Date | DateRange;
}

export interface DatePickerLabels {
  clear?: string;
  today?: string;
  done?: string;
  previousMonth?: string;
  nextMonth?: string;
  time?: string;
}

interface Base {
  placeholder?: string;
  /** Field size on the shared scale. Inside a `Field`, its size. @default 'md' */
  size?: FieldSize;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  minDate?: Date;
  maxDate?: Date;
  /** Shows the clear (X) in the field and "Clear" in the panel. @default true */
  clearable?: boolean;
  /** Quick picks shown on the left of the calendar ("Last 7 days"). */
  presets?: DatePickerPreset[];
  /** 0 Sunday … 1 Monday. @default 0 */
  weekStartsOn?: 0 | 1;
  /** BCP 47 locale for the field text. @default the browser's */
  locale?: string;
  labels?: DatePickerLabels;
  leadingIcon?: ReactNode;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
  defaultOpen?: boolean;
}

export interface DatePickerDateProps extends Base {
  /** `date` one day · `datetime` a day and a time · `range` two days. @default 'date' */
  mode?: 'date';
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
}

export interface DatePickerDateTimeProps extends Base {
  mode: 'datetime';
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  /** Minutes between times in the list. @default 15 */
  timeStep?: number;
}

export interface DatePickerRangeProps extends Base {
  mode: 'range';
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (value: DateRange) => void;
}

export type DatePickerProps =
  | DatePickerDateProps
  | DatePickerDateTimeProps
  | DatePickerRangeProps;
