import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface FilterChipProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'children'> {
  /** The filter's name: "Status", "Priority". */
  label: string;
  /**
   * What is chosen. Empty (or missing): the chip is at rest. With values it
   * keeps its name and adds a soft blue badge with how many are chosen.
   */
  value?: string | string[];
  /** @default 'md' */
  size?: 'sm' | 'md';
}

export interface FilterBarProps {
  /** Chips (`FilterChip`, usually each one the trigger of a Dropdown or Combobox). */
  children?: ReactNode;
  /** The "Filters" button that opens every filter. Omit it to hide it. */
  allFilters?: {
    /** How many filters are applied. */
    count?: number;
    onClick: () => void;
    label?: string;
  };
  /** Shows "Reset" at the end of the chips. @default false */
  showReset?: boolean;
  onReset?: () => void;
  resetLabel?: string;
  /** Right end of the filter row: Save view, views menu. */
  actions?: ReactNode;
  'aria-label'?: string;
  'data-testid'?: string;
}
