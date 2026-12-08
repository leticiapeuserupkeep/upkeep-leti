import type {
  BadgeColorStyle,
  BadgeIntent,
  BadgeSize,
  BadgeSizeConfig,
  BadgeStyle,
} from './types';

/*
 * Values are taken 1:1 from the Figma Web Kit component set
 * "Badge" (file 5JtLxTEzJmRYyB1Hj2RJKE, node 12:2429).
 */

/** Token name fragment used by each intent in the color tokens. */
const INTENT_TOKEN: Record<BadgeIntent, string> = {
  base: 'accent',
  neutral: 'neutral',
  warning: 'warning',
  danger: 'error',
  success: 'success',
};

/** Text color used by the soft, outline and surface styles. */
const TINTED_TEXT: Record<BadgeIntent, string> = {
  base: 'var(--color-text-accent)',
  neutral: 'var(--color-text-default)',
  warning: 'var(--color-text-warning)',
  danger: 'var(--color-text-error)',
  success: 'var(--color-text-success)',
};

const TINTED_ICON: Record<BadgeIntent, string> = {
  base: 'var(--color-icon-accent)',
  neutral: 'var(--color-icon-default)',
  warning: 'var(--color-icon-warning)',
  danger: 'var(--color-icon-error)',
  success: 'var(--color-icon-success)',
};

/** Solid neutral and warning fills are light, so they take dark text. */
const SOLID_ON_LIGHT: BadgeIntent[] = ['neutral', 'warning'];

/**
 * Soft fill. Every intent sits on step 3 of its scale so no badge reads
 * weaker or louder than another: neutral and accent already use it as
 * `soft-rest`; success, warning and error keep step 3 in `soft-hover` (their
 * `soft-rest` is the paler step 2, which disappears on white).
 */
const softBg = (intent: BadgeIntent) =>
  intent === 'success' || intent === 'warning' || intent === 'danger'
    ? `var(--color-surface-${INTENT_TOKEN[intent]}-soft-hover)`
    : `var(--color-surface-${INTENT_TOKEN[intent]}-soft-rest)`;

/** Border. Accent uses its soft border step; the rest use their base border. */
const tintBorder = (intent: BadgeIntent) =>
  intent === 'base'
    ? 'var(--color-border-accent-soft-rest)'
    : `var(--color-border-${INTENT_TOKEN[intent]}-rest)`;

const colorFor = (style: BadgeStyle, intent: BadgeIntent): BadgeColorStyle => {
  switch (style) {
    case 'solid': {
      const onLight = SOLID_ON_LIGHT.includes(intent);
      return {
        bg: `var(--color-surface-${INTENT_TOKEN[intent]}-strong-rest)`,
        border: 'transparent',
        text: onLight
          ? 'var(--color-text-default)'
          : 'var(--color-text-keep-white)',
        icon: onLight
          ? 'var(--color-icon-default)'
          : 'var(--color-icon-keep-white)',
      };
    }
    case 'outline':
      return {
        bg: 'transparent',
        border: tintBorder(intent),
        text: TINTED_TEXT[intent],
        icon: TINTED_ICON[intent],
      };
    case 'surface':
      return {
        bg: softBg(intent),
        border: tintBorder(intent),
        text: TINTED_TEXT[intent],
        icon: TINTED_ICON[intent],
      };
    case 'soft':
    default:
      return {
        bg: softBg(intent),
        border: 'transparent',
        text: TINTED_TEXT[intent],
        icon: TINTED_ICON[intent],
      };
  }
};

export const BADGE_STYLES: BadgeStyle[] = [
  'solid',
  'soft',
  'outline',
  'surface',
];
export const BADGE_INTENTS: BadgeIntent[] = [
  'base',
  'neutral',
  'warning',
  'danger',
  'success',
];
export const BADGE_SIZES: BadgeSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

export const COLOR_STYLES: Record<
  BadgeStyle,
  Record<BadgeIntent, BadgeColorStyle>
> = Object.fromEntries(
  BADGE_STYLES.map((s) => [
    s,
    Object.fromEntries(BADGE_INTENTS.map((i) => [i, colorFor(s, i)])),
  ]),
) as Record<BadgeStyle, Record<BadgeIntent, BadgeColorStyle>>;

export const SIZE_CONFIG: Record<BadgeSize, BadgeSizeConfig> = {
  xs: {
    height: 'var(--control-height-xs)', // 20px
    // Tighter than sm so the two read as different sizes; no space token for 6px.
    paddingX: 'var(--space-2xs-plus)',
    paddingY: '0',
    gap: 'var(--space-2xs)', // 4px
    fontSize: 'var(--text-font-size-xxs)', // 11px
    lineHeight: 'var(--text-line-height-xxs)', // 16px
    iconSize: '10px',
  },
  sm: {
    height: 'var(--control-height-sm)', // 24px
    paddingX: 'var(--space-xs)', // 8px
    paddingY: 'var(--space-2xs)', // 4px
    gap: 'var(--space-2xs)', // 4px
    fontSize: 'var(--text-font-size-xs)', // 12px
    lineHeight: 'var(--text-line-height-xs)', // 16px
    iconSize: 'var(--size-2xs)', // 12px
  },
  md: {
    height: 'var(--control-height-md)', // 32px
    paddingX: 'var(--space-sm)', // 12px
    paddingY: 'var(--space-2xs)', // 4px
    gap: 'var(--space-xs)', // 8px
    fontSize: 'var(--text-font-size-sm)', // 14px
    lineHeight: 'var(--text-line-height-sm)', // 20px
    iconSize: 'var(--size-xs)', // 16px
  },
  lg: {
    height: 'var(--control-height-lg)', // 40px
    paddingX: 'var(--space-md)', // 16px
    paddingY: 'var(--space-2xs)', // 4px
    gap: 'var(--space-xs)', // 8px
    fontSize: 'var(--text-font-size-sm)', // 14px
    lineHeight: 'var(--text-line-height-sm)', // 20px
    iconSize: 'var(--size-xs)', // 16px
  },
  xl: {
    height: 'var(--control-height-xl)', // 48px
    paddingX: 'var(--space-lg)', // 20px
    paddingY: 'var(--space-xs)', // 8px
    gap: 'var(--space-xs)', // 8px
    fontSize: 'var(--text-font-size-md)', // 16px
    lineHeight: 'var(--text-line-height-md)', // 24px
    iconSize: 'var(--size-sm)', // 20px
  },
};

/** Dot fill per intent: the strong surface color. */
export const DOT_COLOR: Record<BadgeIntent, string> = Object.fromEntries(
  BADGE_INTENTS.map((i) => [
    i,
    `var(--color-surface-${INTENT_TOKEN[i]}-strong-rest)`,
  ]),
) as Record<BadgeIntent, string>;

export const DOT_SIZE = { sm: '6px', md: '8px' } as const;
