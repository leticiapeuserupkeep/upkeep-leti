import type { DropdownSize } from './types';

/** Leading icon size for md menu items (Figma: Menu › _item-menu). */
export const DROPDOWN_ITEM_ICON_SIZE = 16;

/** Figma Web Kit › Menu › _item-menu: Base ✦ (md) and Small (sm). */
export const DROPDOWN_ITEM_SIZE: Record<
  DropdownSize,
  {
    minHeight: string;
    padding: string;
    fontSize: string;
    lineHeight: string;
    icon: string;
  }
> = {
  sm: {
    minHeight: 'var(--size-md)', // 24px
    padding: 'var(--space-2xs) var(--space-xs)',
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
    icon: '12px',
  },
  md: {
    minHeight: 'var(--size-lg)', // 32px
    padding: 'var(--space-2xs-plus) var(--space-xs)',
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
    icon: `${DROPDOWN_ITEM_ICON_SIZE}px`,
  },
};
