import type { HTMLAttributes } from 'react';

/**
 * XS 24 · SM 28 · MD 32 ✦ · LG 40 · XL 48. All but SM sit on the control size
 * scale (24 / 32 / 40 / 48); SM (28) is the one value off it.
 */
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** The 10 categorical avatar colors, `--color-avatar-01` … `--color-avatar-10`. */
export type AvatarColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface AvatarProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'color'> {
  /** Photo. Without it, or if it fails, the initial of `name` shows. */
  src?: string;
  /** The person's name: gives the initial, the accessible name and the photo alt. */
  name?: string;
  /**
   * Stable id of the person (not their name). The color comes from it, so a
   * person has the same color on every screen, session, device and module.
   */
  userId?: string | number;
  /** @default 'md' */
  size?: AvatarSize;
  /**
   * Fixes the color (1–10). For Storybook previews and rare cases; in the
   * product let `userId` choose.
   */
  color?: AvatarColor;
  /**
   * The name is already written next to the avatar: hides it from screen
   * readers so it is not read twice.
   */
  decorative?: boolean;
  /** White 2px ring, for avatars that overlap (AvatarStack sets it). */
  stacked?: boolean;
}

export interface AvatarStackItem {
  /** Stable id: also gives the avatar its color. */
  id: string;
  name: string;
  src?: string;
}

export interface AvatarStackProps {
  items: AvatarStackItem[];
  /** Avatars shown before "+N". @default 3 */
  max?: number;
  /** @default 'md' */
  size?: AvatarSize;
  'data-testid'?: string;
}
