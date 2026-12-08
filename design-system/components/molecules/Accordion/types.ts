import type { ComponentPropsWithoutRef, ReactNode } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import type { Accordion as AccordionPrimitive } from 'radix-ui';

/** sm 40px header · md 44px ✦ · lg 48px · xl 64px (16px title, 20px above and below). */
export type AccordionSize = 'sm' | 'md' | 'lg' | 'xl';
/** Where the chevron sits: at the far end ✦ or before the title. */
export type AccordionChevron = 'leading' | 'trailing';

interface AccordionRootBase {
  /** @default 'md' */
  size?: AccordionSize;
  /** @default 'trailing' */
  chevron?: AccordionChevron;
  'data-testid'?: string;
}

export type AccordionRootProps = AccordionRootBase &
  (
    | (Omit<
        ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>,
        'type' | 'value' | 'defaultValue' | 'onValueChange' | 'collapsible'
      > & {
        /** One item open at a time. */
        type: 'single';
        value?: string;
        defaultValue?: string;
        onValueChange?: (value: string) => void;
        /** Lets the open item be closed again. @default false */
        collapsible?: boolean;
      })
    | (Omit<
        ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>,
        'type' | 'value' | 'defaultValue' | 'onValueChange' | 'collapsible'
      > & {
        /** Any number of items open at once. */
        type: 'multiple';
        value?: string[];
        defaultValue?: string[];
        onValueChange?: (value: string[]) => void;
      })
  );

export interface AccordionAction {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}

export interface AccordionItemProps
  extends Omit<
    ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>,
    'title'
  > {
  /** Header text. */
  title: ReactNode;
  /** 18px icon (max) before the title. */
  icon?: ReactNode;
  /** A neutral (gray) Badge shown after the title. */
  badge?: ReactNode;
  /**
   * One or two small outline buttons (text only) between the badge and the
   * chevron. Pressing one does not open or close the item.
   */
  actions?: AccordionAction[];
  'data-testid'?: string;
}
