import type { SegmentedControlSize } from './types';

export const SEGMENTED_CONTROL_SIZES: SegmentedControlSize[] = [
  'sm',
  'md',
  'lg',
];

/** Heights follow Button: sm 24 · md 32 ✦ · lg 40. */
export const SEGMENT_SIZE_CONFIG: Record<
  SegmentedControlSize,
  {
    height: string;
    paddingX: string;
    fontSize: string;
    lineHeight: string;
    icon: string;
  }
> = {
  sm: {
    height: 'var(--control-height-sm)',
    paddingX: 'var(--space-xs)',
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
    icon: '12px',
  },
  md: {
    height: 'var(--control-height-md)',
    paddingX: 'var(--space-sm)',
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
    icon: 'var(--size-xs)',
  },
  lg: {
    height: 'var(--control-height-lg)',
    paddingX: 'var(--space-md)',
    fontSize: 'var(--text-font-size-md)',
    lineHeight: 'var(--text-line-height-md)',
    icon: 'var(--size-sm)',
  },
};
