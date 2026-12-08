import type {
  TextVariant,
  DeprecatedTextVariant,
  TextColor,
  VariantConfig,
} from './types';

const BASE_VARIANTS: Record<TextVariant, VariantConfig> = {
  subtext: {
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
    fontWeight: 'var(--font-weight-regular)',
    defaultAs: 'span',
  },
  caption: {
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
    fontWeight: 'var(--font-weight-medium)',
    defaultAs: 'span',
  },
  bodyXs: {
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
    fontWeight: 'var(--font-weight-regular)',
    defaultAs: 'span',
  },
  bodySm: {
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
    fontWeight: 'var(--font-weight-regular)',
    defaultAs: 'span',
  },
  bodyMd: {
    fontSize: 'var(--text-font-size-md)',
    lineHeight: 'var(--text-line-height-md)',
    fontWeight: 'var(--font-weight-regular)',
    defaultAs: 'span',
  },
  bodyEmphasisXs: {
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
    fontWeight: 'var(--font-weight-medium)',
    defaultAs: 'span',
  },
  bodyEmphasisSm: {
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
    fontWeight: 'var(--font-weight-medium)',
    defaultAs: 'span',
  },
  bodyEmphasisMd: {
    fontSize: 'var(--text-font-size-md)',
    lineHeight: 'var(--text-line-height-md)',
    fontWeight: 'var(--font-weight-medium)',
    defaultAs: 'span',
  },
  labelXs: {
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
    fontWeight: 'var(--font-weight-semibold)',
    defaultAs: 'span',
  },
  labelSm: {
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
    fontWeight: 'var(--font-weight-semibold)',
    defaultAs: 'span',
  },
  labelMd: {
    fontSize: 'var(--text-font-size-md)',
    lineHeight: 'var(--text-line-height-md)',
    fontWeight: 'var(--font-weight-semibold)',
    defaultAs: 'span',
  },
  titleLg: {
    fontSize: 'var(--text-font-size-lg)',
    lineHeight: 'var(--text-line-height-lg)',
    fontWeight: 'var(--font-weight-bold)',
    defaultAs: 'span',
  },
  titleXl: {
    fontSize: 'var(--text-font-size-xl)',
    lineHeight: 'var(--text-line-height-xl)',
    fontWeight: 'var(--font-weight-bold)',
    defaultAs: 'span',
  },
  title2xl: {
    fontSize: 'var(--text-font-size-2xl)',
    lineHeight: 'var(--text-line-height-2xl)',
    fontWeight: 'var(--font-weight-bold)',
    defaultAs: 'span',
  },
  heading3xl: {
    fontSize: 'var(--text-font-size-3xl)',
    lineHeight: 'var(--text-line-height-3xl)',
    fontWeight: 'var(--font-weight-extrabold)',
    defaultAs: 'h3',
  },
  headingHuge: {
    fontSize: 'var(--text-font-size-huge)',
    lineHeight: 'var(--text-line-height-huge)',
    fontWeight: 'var(--font-weight-extrabold)',
    defaultAs: 'h2',
  },
};

/** Old numbered name -> the role + size variant it now points to. */
export const DEPRECATED_VARIANT_MAP: Record<
  DeprecatedTextVariant,
  TextVariant
> = {
  body3: 'bodyXs',
  body2: 'bodySm',
  body1: 'bodyMd',
  bodyEmphasis3: 'bodyEmphasisXs',
  bodyEmphasis2: 'bodyEmphasisSm',
  bodyEmphasis1: 'bodyEmphasisMd',
  label3: 'labelXs',
  label2: 'labelSm',
  label1: 'labelMd',
  title3: 'titleLg',
  title2: 'titleXl',
  title1: 'title2xl',
  heading3: 'heading3xl',
  heading2: 'headingHuge',
  heading1: 'headingHuge',
};

const ALIASED_VARIANTS = Object.fromEntries(
  Object.entries(DEPRECATED_VARIANT_MAP).map(([old, next]) => [
    old,
    BASE_VARIANTS[next],
  ]),
) as Record<DeprecatedTextVariant, VariantConfig>;

export const TEXT_VARIANTS: Record<
  TextVariant | DeprecatedTextVariant,
  VariantConfig
> = {
  ...BASE_VARIANTS,
  ...ALIASED_VARIANTS,
  // The old heading1 kept rendering an h1; headingHuge defaults to h2.
  heading1: { ...BASE_VARIANTS.headingHuge, defaultAs: 'h1' },
};

export const COLOR_MAP: Record<TextColor, string> = {
  default: 'var(--color-text-default)',
  subtle: 'var(--color-text-subtle)',
  muted: 'var(--color-text-muted)',
  soft: 'var(--color-text-soft)',
  accent: 'var(--color-text-accent)',
  accentStrong: 'var(--color-text-accent-strong)',
  success: 'var(--color-text-success)',
  warning: 'var(--color-text-warning)',
  error: 'var(--color-text-error)',
  keepWhite: 'var(--color-text-keep-white)',
  keepBlack: 'var(--color-text-keep-black)',
};
