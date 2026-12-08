import type { ComponentPropsWithoutRef, ReactNode } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import type { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';

/** sm 24px (dense toolbars) · md 32px (default) · lg 40px (headers). @default 'md' */
export type SegmentedControlSize = 'sm' | 'md' | 'lg';

export interface SegmentedControlProps
  extends Omit<
    ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>,
    'type' | 'value' | 'defaultValue' | 'onValueChange'
  > {
  /** Selected option (controlled). */
  value?: string;
  /** Initially selected option (uncontrolled). */
  defaultValue?: string;
  /** Called with the new value. Clicking the selected option does not clear it. */
  onValueChange?: (value: string) => void;
  size?: SegmentedControlSize;
  /** Stretches the control and shares the width between the options. @default false */
  fullWidth?: boolean;
  'data-testid'?: string;
}

export interface SegmentedControlItemProps
  extends ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> {
  /** Icon before the label (12px sm, 16px md and lg). */
  icon?: ReactNode;
  'data-testid'?: string;
}
