import type { TabsSize } from './types';

export const TABS_SIZES: TabsSize[] = ['sm', 'md'];

/** Figma Web Kit › Tabs › _trigger-tab: Small and Base ✦. */
export const TAB_SIZE_CONFIG: Record<
  TabsSize,
  {
    height: string;
    paddingX: string;
    innerPadding: string;
    fontSize: string;
    lineHeight: string;
    icon: string;
  }
> = {
  sm: {
    height: 'var(--size-lg)', // 32px
    paddingX: 'var(--space-2xs)', // 4px
    innerPadding: 'var(--space-2xs)', // 4px
    fontSize: 'var(--text-font-size-xs)', // 12px
    lineHeight: 'var(--text-line-height-xs)',
    icon: '12px',
  },
  md: {
    height: 'var(--size-xl)', // 40px
    paddingX: 'var(--space-xs)', // 8px
    innerPadding: '6px var(--space-xs)', // 28px tall chip
    fontSize: 'var(--text-font-size-sm)', // 14px
    lineHeight: 'var(--text-line-height-sm)',
    icon: 'var(--size-xs)', // 16px
  },
};
