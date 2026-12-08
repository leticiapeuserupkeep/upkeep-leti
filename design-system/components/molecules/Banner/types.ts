import type { HTMLAttributes, ReactNode } from 'react';

/**
 * Meaning and color. Mirrors the Figma "Intent" property: `accent` is blue
 * (the default ✦), `accentStrong` is solid blue with white text, `neutral`
 * is gray, `onHold` is the paused / waiting color.
 */
export type BannerIntent =
  | 'accent'
  | 'accentStrong'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'onHold'
  | 'error';

export interface BannerAction {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}

export interface BannerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** @default 'accent' */
  intent?: BannerIntent;
  /** Bold first line. */
  title?: ReactNode;
  /** The detail the user needs. */
  children?: ReactNode;
  /** Replaces the intent icon (16px, in the tinted tile). */
  icon?: ReactNode;
  /** Small text button on the right (no fill). */
  secondaryAction?: BannerAction;
  /** Small outlined (bordered) button on the right, after the secondary one. */
  primaryAction?: BannerAction;
  /** Shows the close (X). Needs `onDismiss`. @default false */
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Accessible name of the close button. @default 'Dismiss' */
  dismissLabel?: string;
  'data-testid'?: string;
}
