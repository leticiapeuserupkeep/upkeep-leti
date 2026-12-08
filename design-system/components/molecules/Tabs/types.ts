import type { ComponentPropsWithoutRef, ReactNode } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import type { Tabs as TabsPrimitive } from 'radix-ui';

/** sm 32px (toolbars, cards) · md 40px (pages). @default 'md' */
export type TabsSize = 'sm' | 'md';

export interface TabsRootProps
  extends ComponentPropsWithoutRef<typeof TabsPrimitive.Root> {
  size?: TabsSize;
  'data-testid'?: string;
}

export interface TabsListProps
  extends ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  /** Draws the 1px line under the tabs. Off inside the Page Header. @default true */
  divider?: boolean;
  'data-testid'?: string;
}

export interface TabsTriggerProps
  extends ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  /** Icon before the label (16px md, 12px sm). */
  icon?: ReactNode;
  'data-testid'?: string;
}

export type TabsContentProps = ComponentPropsWithoutRef<
  typeof TabsPrimitive.Content
> & {
  'data-testid'?: string;
};
