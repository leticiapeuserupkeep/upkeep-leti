import type { AvatarColor, AvatarSize } from './types';

/**
 * Diameter and letter. Letters are Regular (400) at every size. Everything is
 * a token except SM's 28px and XL's 24px letter (no token for either).
 */
export const AVATAR_SIZE: Record<
  AvatarSize,
  { box: string; fontSize: string; lineHeight: string; icon: number }
> = {
  xs: {
    box: 'var(--size-md)', // 24
    fontSize: 'var(--text-font-size-xs)', // 12
    lineHeight: 'var(--text-line-height-xs)',
    icon: 14,
  },
  sm: {
    box: '28px',
    fontSize: 'var(--text-font-size-sm)', // 14
    lineHeight: 'var(--text-line-height-sm)',
    icon: 16,
  },
  md: {
    box: 'var(--size-lg)', // 32
    fontSize: 'var(--text-font-size-md)', // 16
    lineHeight: 'var(--text-line-height-md)',
    icon: 18,
  },
  lg: {
    box: 'var(--size-xl)', // 40
    fontSize: 'var(--text-font-size-xl)', // 20
    lineHeight: 'var(--text-line-height-2xl)',
    icon: 22,
  },
  xl: {
    box: 'var(--size-2xl)', // 48
    fontSize: 'var(--text-font-size-2xl)', // 24
    lineHeight: 'var(--text-line-height-2xl)',
    icon: 26,
  },
};

export const AVATAR_COLOR_COUNT = 10;

/** Names, hexes and contrast with white, for the docs. */
export const AVATAR_COLORS: {
  color: AvatarColor;
  token: string;
  name: string;
  hex: string;
  contrast: number;
}[] = [
  {
    color: 1,
    token: '--color-avatar-01',
    name: 'Purple',
    hex: '#9146C5',
    contrast: 5.4,
  },
  {
    color: 2,
    token: '--color-avatar-02',
    name: 'Magenta',
    hex: '#B54D96',
    contrast: 4.7,
  },
  {
    color: 3,
    token: '--color-avatar-03',
    name: 'Teal',
    hex: '#087E91',
    contrast: 4.77,
  },
  {
    color: 4,
    token: '--color-avatar-04',
    name: 'Tangerine',
    hex: '#BA5730',
    contrast: 4.67,
  },
  {
    color: 5,
    token: '--color-avatar-05',
    name: 'Copper',
    hex: '#946044',
    contrast: 5.23,
  },
  {
    color: 6,
    token: '--color-avatar-06',
    name: 'Jade',
    hex: '#39806B',
    contrast: 4.69,
  },
  {
    color: 7,
    token: '--color-avatar-07',
    name: 'Amber',
    hex: '#9C6915',
    contrast: 4.72,
  },
  {
    color: 8,
    token: '--color-avatar-08',
    name: 'Lilac',
    hex: '#A34CB5',
    contrast: 4.93,
  },
  {
    color: 9,
    token: '--color-avatar-09',
    name: 'Leaf',
    hex: '#537E43',
    contrast: 4.74,
  },
  {
    color: 10,
    token: '--color-avatar-10',
    name: 'Rose',
    hex: '#BF4C6F',
    contrast: 4.69,
  },
];

/** Overlap of stacked avatars (Figma › AvatarStack). */
export const STACK_OVERLAP = '-8px';
export const DEFAULT_STACK_MAX = 3;

/** "Ana Torres" → "A": the first letter of the first name, uppercase. */
export const getInitial = (name?: string) => {
  const first = (name ?? '').trim().split(/\s+/)[0] ?? '';
  const letter = Array.from(first).find((ch) => /\p{L}|\p{N}/u.test(ch));
  return letter ? letter.toUpperCase() : '';
};

/**
 * A stable color for a person from their id (FNV-1a, so it is the same on
 * every device and run). Never from the name, role or anything that can change.
 */
export const getAvatarColor = (
  userId?: string | number,
): AvatarColor | null => {
  if (userId === undefined || userId === null || userId === '') return null;
  let hash = 0x811c9dc5;
  const id = String(userId);
  for (let i = 0; i < id.length; i += 1) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return ((hash % AVATAR_COLOR_COUNT) + 1) as AvatarColor;
};
