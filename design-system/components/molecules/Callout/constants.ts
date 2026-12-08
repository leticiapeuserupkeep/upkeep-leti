import type { CalloutEmphasis, CalloutSize } from './types';

/** Surface, border, icon and text colors of each emphasis (CSS values). */
export const CALLOUT_COLORS: Record<
  CalloutEmphasis,
  { bg: string; tile: string; border: string; icon: string; text: string }
> = {
  base: {
    bg: 'var(--color-surface-accent-soft-rest)',
    tile: 'var(--color-surface-accent-soft-hover)',
    border: 'var(--color-border-accent-soft-rest)',
    icon: 'var(--color-icon-default)',
    text: 'var(--color-text-default)',
  },
  neutral: {
    bg: 'var(--color-surface-neutral-soft-rest)',
    tile: 'var(--color-surface-neutral-soft-hover)',
    border: 'var(--color-border-neutral-rest)',
    icon: 'var(--color-icon-default)',
    text: 'var(--color-text-default)',
  },
  success: {
    bg: 'var(--color-surface-success-soft-rest)',
    tile: 'var(--color-surface-success-soft-hover)',
    border: 'var(--color-border-success-rest)',
    icon: 'var(--color-icon-success)',
    text: 'var(--color-text-default)',
  },
  caution: {
    bg: 'var(--color-surface-warning-soft-rest)',
    tile: 'var(--color-surface-warning-soft-hover)',
    border: 'var(--color-border-warning-rest)',
    icon: 'var(--color-icon-warning)',
    text: 'var(--color-text-default)',
  },
  danger: {
    bg: 'var(--color-surface-error-soft-rest)',
    tile: 'var(--color-surface-error-soft-hover)',
    border: 'var(--color-border-error-rest)',
    icon: 'var(--color-icon-error)',
    text: 'var(--color-text-default)',
  },
};

/** Padding, gap, radius and icon tile per size (md 64px high, sm 48px). */
export const CALLOUT_SIZE: Record<
  CalloutSize,
  { padding: string; gap: string; radius: string; tile: string }
> = {
  md: {
    padding: 'var(--space-sm)',
    gap: 'var(--space-sm)',
    radius: 'var(--radius-sm)',
    tile: 'var(--size-xl)',
  },
  sm: {
    padding: 'var(--space-xs)',
    gap: 'var(--space-xs)',
    radius: 'var(--radius-xs)',
    tile: 'var(--size-lg)',
  },
};

export const CALLOUT_EMPHASES: CalloutEmphasis[] = [
  'base',
  'neutral',
  'success',
  'caution',
  'danger',
];
