import { SIZE_CONFIG } from '../Badge/constants';
import type { ChipSize } from './types';

export const CHIP_SIZES: ChipSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/**
 * Chip uses the Badge size scale (height, padding, gap, text) so the two read
 * as one family. Icons go from 10px (xs) to 20px (xl).
 */
export const CHIP_SIZE_CONFIG = SIZE_CONFIG;

/** Icon / × glyph size per chip size: 10 · 12 · 16 · 18 · 20 (lg +2px, xl +4px so they read at that height). */
export const CHIP_ICON: Record<ChipSize, string> = {
  xs: '10px',
  sm: '12px',
  md: '16px',
  lg: '18px',
  xl: '20px',
};

/** Hit area of the × button. */
export const CHIP_REMOVE: Record<ChipSize, string> = {
  xs: '14px',
  sm: '16px',
  md: '20px',
  lg: '24px',
  xl: '24px',
};
