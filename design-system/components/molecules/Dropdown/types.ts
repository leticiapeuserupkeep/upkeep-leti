import type { ComponentPropsWithoutRef, ReactNode } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import type { DropdownMenu as MenuPrimitive } from 'radix-ui';

/** sm 24px rows (dense lists, toolbars) · md 32px rows. @default 'md' */
export type DropdownSize = 'sm' | 'md';
export type DropdownItemVariant = 'default' | 'destructive';

export type DropdownRootProps = ComponentPropsWithoutRef<
  typeof MenuPrimitive.Root
>;

export type DropdownTriggerProps = ComponentPropsWithoutRef<
  typeof MenuPrimitive.Trigger
>;

export interface DropdownContentProps
  extends ComponentPropsWithoutRef<typeof MenuPrimitive.Content> {
  size?: DropdownSize;
  /** Minimum width of the menu. @default 180 */
  minWidth?: number | string;
  'data-testid'?: string;
}

interface ItemExtras {
  /** Icon before the label (16px md, 12px sm). */
  leadingIcon?: ReactNode;
  /** A second line under the label, muted. */
  description?: ReactNode;
  /** Keyboard shortcut shown at the right ("⌘ C"). Display only. */
  shortcut?: ReactNode;
  /**
   * Badge or muted hint on the right (same slot as Select option `trailing`).
   * When one row in a panel has `trailing` or a leading icon, siblings reserve
   * the same slots so labels stay aligned.
   */
  trailing?: ReactNode;
  'data-testid'?: string;
}

export type DropdownItemProps = Omit<
  ComponentPropsWithoutRef<typeof MenuPrimitive.Item>,
  'color'
> &
  ItemExtras & {
    /** `destructive` for delete-type actions: red text. */
    variant?: DropdownItemVariant;
  };

export type DropdownCheckboxItemProps = ComponentPropsWithoutRef<
  typeof MenuPrimitive.CheckboxItem
> &
  Omit<ItemExtras, 'leadingIcon'>;

export type DropdownRadioItemProps = ComponentPropsWithoutRef<
  typeof MenuPrimitive.RadioItem
> &
  Omit<ItemExtras, 'leadingIcon'>;

export type DropdownSubTriggerProps = ComponentPropsWithoutRef<
  typeof MenuPrimitive.SubTrigger
> &
  Pick<ItemExtras, 'leadingIcon' | 'data-testid'>;

export type DropdownSubContentProps = ComponentPropsWithoutRef<
  typeof MenuPrimitive.SubContent
> & {
  'data-testid'?: string;
};
