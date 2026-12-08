import type { HTMLAttributes, ReactNode } from 'react';

/**
 * Color and meaning. Mirrors the Figma "Emphasis" property: `base` (blue)
 * is the default ✦.
 */
export type CalloutEmphasis =
  | 'base'
  | 'neutral'
  | 'success'
  | 'caution'
  | 'danger';

/** md 12px padding, 12px radius, 40px icon tile ✦ · sm 8px padding, 8px radius, 32px tile. */
export type CalloutSize = 'sm' | 'md';

export interface CalloutProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** @default 'base' */
  emphasis?: CalloutEmphasis;
  /** @default 'md' */
  size?: CalloutSize;
  /** The short message. */
  children: ReactNode;
  /** Replaces the emphasis icon (16px). Pass `null` to hide it. */
  icon?: ReactNode | null;
  /** Shows the close (X) at the end. Needs `onDismiss`. @default false */
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Accessible name of the close button. @default 'Dismiss' */
  dismissLabel?: string;
  'data-testid'?: string;
}
