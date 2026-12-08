import type { HTMLAttributes, ReactNode } from 'react';

/**
 * Fill treatment. Mirrors the Figma "Style" property.
 * `soft` is the Figma default (✦).
 */
export type BadgeStyle = 'solid' | 'soft' | 'outline' | 'surface';

/**
 * Semantic meaning. Mirrors the Figma "Intent" property.
 * `base` (accent) is the Figma default (✦).
 */
export type BadgeIntent = 'base' | 'neutral' | 'warning' | 'danger' | 'success';

/**
 * Shared DS control size scale (control-tokens.css): the same size name means
 * the same height across Badge, Button, Chip, Dropdown, Select and fields.
 * xs 20px · sm 24px · md 32px · lg 40px · xl 48px. `sm` is the Badge default (✦ in Figma).
 */
export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Token references for one style × intent combination. */
export interface BadgeColorStyle {
  bg: string;
  border: string;
  text: string;
  icon: string;
}

/** Token references for one size. */
export interface BadgeSizeConfig {
  height: string;
  paddingX: string;
  paddingY: string;
  gap: string;
  fontSize: string;
  lineHeight: string;
  iconSize: string;
}

/**
 * Props for `<Badge>`.
 *
 * A compact, non-interactive label for status, priority or counts.
 */
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Fill treatment (the Figma "Style" property; named `variant` because
   * `style` is React's inline-style prop). @default 'soft'
   */
  variant?: BadgeStyle;
  /** Semantic color. @default 'base' */
  intent?: BadgeIntent;
  /** Size on the shared control scale. @default 'sm' */
  size?: BadgeSize;
  /** Icon rendered before the label. Decorative: hidden from screen readers. */
  leadingIcon?: ReactNode;
  children: ReactNode;
}

/** Props for `<BadgeDot>`: a small colored dot, used alone or next to text. */
export interface BadgeDotProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic color. @default 'base' */
  intent?: BadgeIntent;
  /** 6px (sm) or 8px (md). Mirrors the Figma BadgeDot sizes. @default 'md' */
  size?: 'sm' | 'md';
  /**
   * What the dot means, for screen readers. Omit only when the dot sits next
   * to text that already says it (it is then hidden from assistive tech).
   */
  label?: string;
}
