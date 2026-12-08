import type { ComponentPropsWithoutRef } from 'react';

/** sm 6px track · md 8px ✦ · lg 12px track (thumbs 10 · 12 · 16). */
export type SliderSize = 'sm' | 'md' | 'lg';
export type SliderOrientation = 'horizontal' | 'vertical';

export interface SliderProps
  extends Omit<
    ComponentPropsWithoutRef<'span'>,
    'defaultValue' | 'onChange' | 'dir'
  > {
  /**
   * Controlled value. One number is a single thumb; two numbers are a range
   * (from, to).
   */
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  /** Called when the user lets go (end of a drag or a key press). */
  onValueCommit?: (value: number[]) => void;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  /** @default 'md' */
  size?: SliderSize;
  /** @default 'horizontal' */
  orientation?: SliderOrientation;
  disabled?: boolean;
  /**
   * Names the slider. In a range the thumbs read "<label> minimum" and
   * "<label> maximum".
   */
  'aria-label'?: string;
  'data-testid'?: string;
}
