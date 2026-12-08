import type { ThumbnailSize } from './types';

/** Squares with the same sizes as Avatar (SM 28 is the one off the control scale). */
export const THUMBNAIL_SIZE: Record<
  ThumbnailSize,
  { box: string; fontSize: string; lineHeight: string }
> = {
  xs: {
    box: 'var(--size-md)',
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
  },
  sm: {
    box: '28px',
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
  },
  md: {
    box: 'var(--size-lg)',
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
  },
  lg: {
    box: 'var(--size-xl)',
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
  },
  xl: {
    box: 'var(--size-2xl)',
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
  },
};

/** The empty-state icon never grows past this. */
export const EMPTY_ICON_SIZE = 16;
/** Enlarged images in tooltips. */
export const PREVIEW_MAX_WIDTH = 180;
/** Tooltip max width: the preview plus its padding. */
export const PREVIEW_TOOLTIP_MAX_WIDTH = 196;
export const DEFAULT_STACK_MAX = 2;
