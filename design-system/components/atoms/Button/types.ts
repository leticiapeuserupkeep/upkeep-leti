import type { ButtonHTMLAttributes, ReactNode } from 'react';

/** Color of the optional Button badge. */
export type ButtonBadgeTone = 'neutral' | 'accent' | 'dark';

/** Appearance. Same vocabulary as Badge. */
export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost';

/** Color: base = brand, neutral = gray, danger = destructive red. */
export type ButtonIntent = 'base' | 'neutral' | 'danger';

/**
 * Shared DS control size scale (control-tokens.css): the same size name means
 * the same height across Button, Badge, Chip, Dropdown, Select and fields.
 * xs 20 · sm 24 · md 32 (default) · lg 40 · xl 48.
 */
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** CSS variable references for a single variant's color scheme. */
export interface VariantStyle {
  bg: string;
  bgHover: string;
  bgActive: string;
  bgDisabled: string;
  text: string;
  textHover?: string;
  textActive?: string;
  textDisabled: string;
  icon: string;
  iconHover?: string;
  iconActive?: string;
  iconDisabled: string;
  border: string;
  borderHover: string;
  borderActive: string;
  borderDisabled: string;
}

/** CSS variable references for a single size configuration. */
export interface SizeConfig {
  height: string;
  paddingX: string;
  paddingY: string;
  fontSize: string;
  lineHeight: string;
  iconSize: string;
  gap: string;
  borderRadius: string;
}

/**
 * Props for the `<Button>` component.
 *
 * Supports all native `<button>` attributes plus design-system variant,
 * size, and optional leading/trailing icon slots.
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Appearance. @default 'solid' */
  variant?: ButtonVariant;
  /**
   * Color. Defaults per variant: solid → base, soft → neutral,
   * outline → neutral, ghost → base.
   */
  intent?: ButtonIntent;
  /** Size on the shared control scale. @default 'md' */
  size?: ButtonSize;
  /**
   * Shows a spinner in place of the leading icon and marks the button busy.
   * It keeps its colors but ignores clicks until the action finishes.
   */
  loading?: boolean;
  /** Icon rendered before the label text. */
  leadingIcon?: ReactNode;
  /** Icon rendered after the label text. */
  trailingIcon?: ReactNode;
  /** Count or short text in a small gray Badge after the label, before the trailing icon. */
  badge?: ReactNode;
  /** Badge color: gray soft, blue soft or dark. @default 'neutral' */
  badgeTone?: ButtonBadgeTone;
  children: ReactNode;
}

/**
 * Props for the `<IconButton>` component.
 *
 * Renders a single centered icon with no visible text.
 * `aria-label` is required for screen-reader accessibility.
 */
export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Appearance. @default 'solid' */
  variant?: ButtonVariant;
  /** Color. Defaults per variant, as on Button. */
  intent?: ButtonIntent;
  /** Size on the shared control scale. @default 'md' */
  size?: ButtonSize;
  /** The icon element to render. */
  icon: ReactNode;
  /** Required accessible label since the button has no visible text. */
  'aria-label': string;
  /**
   * Tooltip on hover and focus. Defaults to the `aria-label` (DS rule: icon-only
   * buttons always say what they do); `false` turns it off.
   */
  tooltip?: ReactNode | false;
  /** @default 'top' */
  tooltipSide?: 'top' | 'right' | 'bottom' | 'left';
}
