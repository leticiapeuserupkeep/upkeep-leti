import type { PopoverSize } from './types';

export const POPOVER_SIZES: PopoverSize[] = ['sm', 'md', 'lg'];

/** Panel width in px per size. */
export const POPOVER_WIDTH: Record<PopoverSize, string> = {
  sm: '240px',
  md: '320px',
  lg: '400px',
};
