import type { FieldSize, FieldSizeConfig } from './types';

export const FIELD_SIZES: readonly FieldSize[] = ['sm', 'md', 'lg', 'xl'];

/**
 * One box for every field (text, search, select, date…). Matches the Figma
 * Web Kit "text-field" and "search-bar" (sm 24 · md 32 · lg 40 · xl 48).
 * paddingX is where the text starts, measured from the outer edge.
 * iconSize (leading icon and chevron) is 2px over the text icon scale so
 * small chevrons stay readable: 16 · 18 · 18 · 22.
 */
export const FIELD_SIZE_CONFIG: Record<FieldSize, FieldSizeConfig> = {
  sm: {
    height: 'var(--control-height-sm)', // 24px
    fontSize: 'var(--text-font-size-xs)', // 12px
    lineHeight: 'var(--text-line-height-xs)', // 16px
    paddingX: 'var(--space-xs)', // 8px
    iconSize: 'var(--size-xs)', // 16px
    borderRadius: 'var(--radius-xs)', // 8px
  },
  md: {
    height: 'var(--control-height-md)', // 32px
    fontSize: 'var(--text-font-size-sm)', // 14px
    lineHeight: 'var(--text-line-height-sm)', // 20px
    paddingX: '10px', // Figma (4 + 6); no 10px space token
    iconSize: '18px', // 16 + 2 so the chevron reads; no 18px size token
    borderRadius: 'var(--radius-xs)', // 8px
  },
  lg: {
    height: 'var(--control-height-lg)', // 40px
    fontSize: 'var(--text-font-size-md)', // 16px
    lineHeight: 'var(--text-line-height-md)', // 24px
    paddingX: 'var(--space-sm)', // 12px
    iconSize: '18px', // no 18px size token
    borderRadius: 'var(--radius-sm)', // 12px
  },
  xl: {
    height: 'var(--control-height-xl)', // 48px
    fontSize: 'var(--text-font-size-md)', // 16px
    lineHeight: 'var(--text-line-height-md)', // 24px
    paddingX: 'var(--space-md)', // 16px
    iconSize: '22px', // 20 + 2; no 22px size token
    borderRadius: 'var(--radius-sm)', // 12px
  },
};

/** IconButton size that fits inside each input size (one step down). */
export const TRAILING_BUTTON_SIZE = {
  sm: 'xs',
  md: 'sm',
  lg: 'md',
  xl: 'lg',
} as const;
