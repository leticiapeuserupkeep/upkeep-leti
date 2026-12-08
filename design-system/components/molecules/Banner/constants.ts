import type { BannerIntent } from './types';

/** Surface, icon tile, icon and text colors of each intent (CSS values). */
export const BANNER_COLORS: Record<
  BannerIntent,
  { bg: string; tile: string; icon: string; text: string }
> = {
  accent: {
    bg: 'var(--color-surface-accent-soft-rest)',
    tile: 'var(--color-surface-accent-soft-hover)',
    icon: 'var(--color-icon-accent)',
    text: 'var(--color-text-default)',
  },
  accentStrong: {
    bg: 'var(--color-surface-accent-strong-rest)',
    tile: 'var(--color-surface-accent-strong-hover)',
    icon: 'var(--color-icon-keep-white)',
    text: 'var(--color-text-keep-white)',
  },
  neutral: {
    bg: 'var(--color-surface-neutral-soft-rest)',
    tile: 'var(--color-surface-neutral-soft-hover)',
    icon: 'var(--color-icon-default)',
    text: 'var(--color-text-default)',
  },
  success: {
    bg: 'var(--color-surface-success-soft-rest)',
    tile: 'var(--color-surface-success-soft-hover)',
    icon: 'var(--color-icon-success)',
    text: 'var(--color-text-default)',
  },
  warning: {
    bg: 'var(--color-surface-warning-soft-rest)',
    tile: 'var(--color-surface-warning-soft-hover)',
    icon: 'var(--color-icon-warning)',
    text: 'var(--color-text-default)',
  },
  onHold: {
    bg: 'var(--color-surface-on-hold-soft-rest)',
    tile: 'var(--color-surface-on-hold-soft-hover)',
    icon: 'var(--color-icon-on-hold)',
    text: 'var(--color-text-default)',
  },
  error: {
    bg: 'var(--color-surface-error-soft-rest)',
    tile: 'var(--color-surface-error-soft-hover)',
    icon: 'var(--color-icon-error)',
    text: 'var(--color-text-default)',
  },
};

export const BANNER_INTENTS: BannerIntent[] = [
  'accent',
  'accentStrong',
  'neutral',
  'success',
  'warning',
  'onHold',
  'error',
];
