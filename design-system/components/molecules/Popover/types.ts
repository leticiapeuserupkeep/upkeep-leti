import type { ComponentPropsWithoutRef, ReactNode } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import type { Popover as PopoverPrimitive } from 'radix-ui';

/** Panel width: sm 240px · md 320px (default) · lg 400px. */
export type PopoverSize = 'sm' | 'md' | 'lg';

export interface PopoverContentProps
  extends ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> {
  /** @default 'md' */
  size?: PopoverSize;
  'data-testid'?: string;
}

export interface PopoverHeaderProps {
  /** Short title ("Assign technician"). */
  title: ReactNode;
  /** One line under the title. */
  description?: ReactNode;
  /** Adds a × that closes the popover. Needs `closeLabel`. @default false */
  closable?: boolean;
  /** Accessible name of the × ("Close"). */
  closeLabel?: string;
  'data-testid'?: string;
}

export interface PopoverFooterProps extends ComponentPropsWithoutRef<'div'> {
  'data-testid'?: string;
}
