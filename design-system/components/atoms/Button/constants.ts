import type {
  ButtonIntent,
  ButtonVariant,
  ButtonSize,
  VariantStyle,
  SizeConfig,
} from './types';

/*
 * Style × Intent, the same vocabulary as Badge (DES-587):
 *   variant: solid · soft · outline · ghost   (appearance)
 *   intent:  base (brand) · neutral (gray) · danger (red)
 * Outline and ghost hover/pressed use the intent's soft surface; neutral uses
 * translucent overlays so it also works on colored backgrounds.
 */
interface IntentPalette {
  solid: [string, string, string];
  onSolidText: string;
  onSolidIcon: string;
  soft: [string, string, string];
  text: string;
  textStrong?: string;
  icon: string;
  iconStrong?: string;
  border: [string, string, string];
  tint: [string, string];
}

const INTENT_PALETTE: Record<ButtonIntent, IntentPalette> = {
  base: {
    solid: [
      'var(--color-surface-accent-strong-rest)',
      'var(--color-surface-accent-strong-hover)',
      'var(--color-surface-accent-strong-active)',
    ],
    onSolidText: 'var(--color-text-keep-white)',
    onSolidIcon: 'var(--color-icon-keep-white)',
    soft: [
      'var(--color-surface-accent-soft-rest)',
      'var(--color-surface-accent-soft-hover)',
      'var(--color-surface-accent-soft-active)',
    ],
    text: 'var(--color-text-accent)',
    textStrong: 'var(--color-text-accent-strong)',
    icon: 'var(--color-icon-accent)',
    iconStrong: 'var(--color-icon-accent-strong)',
    border: [
      'var(--color-border-accent-soft-rest)',
      'var(--color-border-accent-soft-hover)',
      'var(--color-border-accent-soft-active)',
    ],
    tint: [
      'var(--color-surface-accent-soft-rest)',
      'var(--color-surface-accent-soft-hover)',
    ],
  },
  neutral: {
    solid: [
      'var(--color-surface-neutral-strong-rest)',
      'var(--color-surface-neutral-strong-hover)',
      'var(--color-surface-neutral-strong-active)',
    ],
    onSolidText: 'var(--color-text-default)',
    onSolidIcon: 'var(--color-icon-default)',
    soft: [
      'var(--color-surface-neutral-soft-rest)',
      'var(--color-surface-neutral-soft-hover)',
      'var(--color-surface-neutral-soft-active)',
    ],
    text: 'var(--color-text-default)',
    icon: 'var(--color-icon-default)',
    border: [
      'var(--color-border-neutral-rest)',
      'var(--color-border-neutral-active)',
      'var(--color-border-neutral-active)',
    ],
    tint: ['var(--color-overlay-light)', 'var(--color-overlay-heavy)'],
  },
  danger: {
    solid: [
      'var(--color-surface-error-strong-rest)',
      'var(--color-surface-error-strong-hover)',
      'var(--color-surface-error-strong-active)',
    ],
    onSolidText: 'var(--color-text-keep-white)',
    onSolidIcon: 'var(--color-icon-keep-white)',
    soft: [
      'var(--color-surface-error-soft-rest)',
      'var(--color-surface-error-soft-hover)',
      'var(--color-surface-error-soft-active)',
    ],
    text: 'var(--color-text-error)',
    icon: 'var(--color-icon-error)',
    border: [
      'var(--color-border-error-rest)',
      'var(--color-border-error-hover)',
      'var(--color-border-error-active)',
    ],
    tint: [
      'var(--color-surface-error-soft-rest)',
      'var(--color-surface-error-soft-hover)',
    ],
  },
};

const FILLED_DISABLED = {
  bgDisabled: 'var(--color-background-medium)',
  textDisabled: 'var(--color-text-muted)',
  iconDisabled: 'var(--color-icon-muted)',
  borderDisabled: 'transparent',
};

const NONE = 'transparent';

export const getVariantStyle = (
  variant: ButtonVariant,
  intent: ButtonIntent,
): VariantStyle => {
  const p = INTENT_PALETTE[intent];
  switch (variant) {
    case 'solid':
      return {
        bg: p.solid[0],
        bgHover: p.solid[1],
        bgActive: p.solid[2],
        text: p.onSolidText,
        icon: p.onSolidIcon,
        // Neutral pressed is dark (slate-11): switch to white for contrast.
        ...(intent === 'neutral'
          ? {
              textActive: 'var(--color-text-keep-white)',
              iconActive: 'var(--color-icon-keep-white)',
            }
          : {}),
        border: NONE,
        borderHover: NONE,
        borderActive: NONE,
        ...FILLED_DISABLED,
      };
    case 'soft':
      return {
        bg: p.soft[0],
        bgHover: p.soft[1],
        bgActive: p.soft[2],
        text: p.text,
        icon: p.icon,
        border: NONE,
        borderHover: NONE,
        borderActive: NONE,
        ...FILLED_DISABLED,
      };
    case 'outline':
      return {
        bg: NONE,
        bgHover: p.tint[0],
        bgActive: p.tint[1],
        bgDisabled: NONE,
        text: p.text,
        textDisabled: 'var(--color-text-soft)',
        icon: p.icon,
        iconDisabled: 'var(--color-icon-soft)',
        border: p.border[0],
        borderHover: p.border[1],
        borderActive: p.border[2],
        borderDisabled: 'var(--color-border-neutral-rest)',
      };
    case 'ghost':
    default:
      return {
        bg: NONE,
        bgHover: p.tint[0],
        bgActive: p.tint[1],
        bgDisabled: NONE,
        text: p.text,
        textHover: p.textStrong,
        textActive: p.textStrong,
        textDisabled: 'var(--color-text-soft)',
        icon: p.icon,
        iconHover: p.iconStrong,
        iconActive: p.iconStrong,
        iconDisabled: 'var(--color-icon-soft)',
        border: NONE,
        borderHover: NONE,
        borderActive: NONE,
        borderDisabled: NONE,
      };
  }
};

export const BUTTON_VARIANTS: ButtonVariant[] = [
  'solid',
  'soft',
  'outline',
  'ghost',
];
export const BUTTON_INTENTS: ButtonIntent[] = ['base', 'neutral', 'danger'];

/** Intent used when none is passed. */
export const DEFAULT_INTENT: Record<ButtonVariant, ButtonIntent> = {
  solid: 'base',
  soft: 'neutral',
  outline: 'neutral',
  ghost: 'base',
};

export const resolveVariant = (
  variant: ButtonVariant,
  intent?: ButtonIntent,
): [ButtonVariant, ButtonIntent] => [
  variant,
  intent ?? DEFAULT_INTENT[variant],
];

/*
 * Sizes match the Figma Web Kit button-base (sm/md/lg) and extend it to the
 * shared control scale (xs/xl). Icon-to-label gap is 8px from sm up, as in
 * Figma (DES-587).
 */
export const SIZE_CONFIG: Record<ButtonSize, SizeConfig> = {
  xs: {
    height: 'var(--control-height-xs)', // 20px
    paddingX: 'var(--space-2xs-plus)',
    paddingY: '0',
    fontSize: 'var(--text-font-size-xxs)', // 11px, matches Badge xs
    lineHeight: 'var(--text-line-height-xxs)', // 16px
    iconSize: 'var(--size-2xs)', // 12px
    gap: 'var(--space-2xs)', // 4px
    borderRadius: 'var(--radius-2xs)', // 4px
  },
  sm: {
    height: 'var(--control-height-sm)', // 24px
    paddingX: 'var(--space-xs)', // 8px
    paddingY: 'var(--space-2xs)', // 4px
    fontSize: 'var(--text-font-size-xs)', // 12px
    lineHeight: 'var(--text-line-height-xs)', // 16px
    iconSize: 'var(--size-xs)', // 16px
    gap: 'var(--space-xs)', // 8px
    borderRadius: 'var(--radius-2xs)', // 4px
  },
  md: {
    height: 'var(--control-height-md)', // 32px
    paddingX: 'var(--space-sm)', // 12px
    paddingY: 'var(--space-2xs)', // 4px
    fontSize: 'var(--text-font-size-sm)', // 14px
    lineHeight: 'var(--text-line-height-sm)', // 20px
    iconSize: 'var(--size-xs)', // 16px
    gap: 'var(--space-xs)', // 8px
    borderRadius: 'var(--radius-xs)', // 8px
  },
  lg: {
    height: 'var(--control-height-lg)', // 40px
    paddingX: 'var(--space-md)', // 16px
    paddingY: 'var(--space-xs)', // 8px
    fontSize: 'var(--text-font-size-md)', // 16px
    lineHeight: 'var(--text-line-height-md)', // 24px
    iconSize: 'var(--size-sm)', // 20px
    gap: 'var(--space-xs)', // 8px
    borderRadius: 'var(--radius-sm)', // 12px
  },
  xl: {
    height: 'var(--control-height-xl)', // 48px
    paddingX: 'var(--space-lg)', // 20px
    paddingY: 'var(--space-sm)', // 12px
    fontSize: 'var(--text-font-size-md)', // 16px
    lineHeight: 'var(--text-line-height-md)', // 24px
    iconSize: 'var(--size-sm)', // 20px
    gap: 'var(--space-xs)', // 8px
    borderRadius: 'var(--radius-sm)', // 12px
  },
};

export const BUTTON_SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
