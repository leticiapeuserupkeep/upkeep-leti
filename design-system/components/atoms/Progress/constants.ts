import type { ProgressSize } from './types';

/** Bar height per size, all on space tokens. */
export const PROGRESS_HEIGHT: Record<ProgressSize, string> = {
  sm: 'var(--space-2xs)', // 4
  md: 'var(--space-2xs-plus)', // 6
  lg: 'var(--space-xs)', // 8
};

export const clampProgress = (value: number): number =>
  Math.min(100, Math.max(0, value));
