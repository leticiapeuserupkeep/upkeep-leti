import type { SliderSize } from './types';

/** Track thickness, thumb size and thumb radius per size (px). */
export const SLIDER_METRICS: Record<
  SliderSize,
  { track: number; thumb: number; radius: number }
> = {
  sm: { track: 6, thumb: 10, radius: 3 },
  md: { track: 8, thumb: 12, radius: 4 },
  lg: { track: 12, thumb: 16, radius: 6 },
};

/** Length of a vertical slider when its parent gives it no height. */
export const SLIDER_VERTICAL_LENGTH = 160;
