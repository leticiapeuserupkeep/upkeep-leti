import type { ChoiceSize } from '../../utilities/ChoiceRow';
import type { ToggleSize } from './types';

/** Legacy size names → the shared scale. */
export const TOGGLE_SIZE_ALIAS: Record<ToggleSize, ChoiceSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  small: 'sm',
  base: 'md',
  large: 'lg',
};

/** Track width × height; the thumb is height − 2px (inside the 1px border). */
export const TOGGLE_TRACK: Record<
  ChoiceSize,
  { width: number; height: number }
> = {
  sm: { width: 28, height: 16 },
  md: { width: 36, height: 20 },
  lg: { width: 44, height: 24 },
};
