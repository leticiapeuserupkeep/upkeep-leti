import type { HTMLAttributes } from 'react';

/** sm 4px · md 6px ✦ · lg 8px (bar height). */
export type ProgressSize = 'sm' | 'md' | 'lg';

export interface ProgressProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * Done so far, 0 to 100. Leave it out when the amount is unknown: the bar
   * then slides on its own (indeterminate).
   */
  value?: number;
  /** @default 'md' */
  size?: ProgressSize;
  /** Text above the bar, on the left. Also names the progress bar. */
  label?: string;
  /** Shows the percentage above the bar, on the right (not when indeterminate). */
  showValue?: boolean;
  'data-testid'?: string;
}
