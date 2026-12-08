import type { ReactNode } from 'react';

/** Same names as `addToast({ variant })` in web-app's @upkeepapp/upkeep-components. */
export type ToastVariant = 'info' | 'success' | 'warning' | 'error' | 'loading';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastProps {
  variant?: ToastVariant;
  /** The message: what happened ("Work order saved"). */
  header: ReactNode;
  /** Small line under the header (which record, where). */
  subtitle?: ReactNode;
  /** Longer text under the header. */
  bodyContent?: ReactNode;
  /** One text action on the right ("Undo", "View"). */
  action?: ToastAction;
  /** Shows the close (X). @default true */
  dismissable?: boolean;
  onDismiss?: () => void;
  /** @default 'Dismiss' */
  dismissLabel?: string;
  /** Set by the viewport while the toast leaves (exit motion). */
  leaving?: boolean;
  'data-testid'?: string;
}
