import type { HTMLAttributes, ReactNode } from 'react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Meaning and color. `info` is blue, the rest follow their status. @default 'info' */
  variant?: AlertVariant;
  /** Bold first line: what the alert is about. Optional. */
  title?: ReactNode;
  /** The detail the user needs (what happened, what to do). */
  children?: ReactNode;
  /** Shows the close (X). Needs `onDismiss`. @default false */
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Accessible name of the close button. @default 'Dismiss' */
  dismissLabel?: string;
  'data-testid'?: string;
}
