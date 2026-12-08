import type { ReactNode } from 'react';
import type { TextProps as RadixTextProps } from '@radix-ui/themes';

/**
 * Typographic variants. Named role + size, the same as the Figma text styles
 * (`Body/md`, `Title/lg`, ...); the size matches the `--text-font-size-*` token.
 */
export type TextVariant =
  | 'subtext'
  | 'caption'
  | 'bodyXs'
  | 'bodySm'
  | 'bodyMd'
  | 'bodyEmphasisXs'
  | 'bodyEmphasisSm'
  | 'bodyEmphasisMd'
  | 'labelXs'
  | 'labelSm'
  | 'labelMd'
  | 'titleLg'
  | 'titleXl'
  | 'title2xl'
  | 'heading3xl'
  | 'headingHuge';

/**
 * Old numbered names, still accepted so existing screens keep working.
 * Use the role + size names for new code.
 * @deprecated
 */
export type DeprecatedTextVariant =
  | 'body3'
  | 'body2'
  | 'body1'
  | 'bodyEmphasis3'
  | 'bodyEmphasis2'
  | 'bodyEmphasis1'
  | 'label3'
  | 'label2'
  | 'label1'
  | 'title3'
  | 'title2'
  | 'title1'
  | 'heading3'
  | 'heading2'
  | 'heading1';

/** Semantic color options backed by `--color-text-*` tokens. */
export type TextColor =
  | 'default'
  | 'subtle'
  | 'muted'
  | 'soft'
  | 'accent'
  | 'accentStrong'
  | 'success'
  | 'warning'
  | 'error'
  | 'keepWhite'
  | 'keepBlack';

/** Allowed HTML elements the Text component can render as. */
export type TextElement =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'p'
  | 'span'
  | 'div'
  | 'label'
  | 'legend'
  | 'em'
  | 'strong';

/** Maps a single variant to its design-system CSS custom properties. */
export interface VariantConfig {
  fontSize: string;
  lineHeight: string;
  fontWeight: string;
  defaultAs: TextElement;
}

/**
 * Props accepted by the Text component.
 *
 * Extends Radix UI Text props (minus props overridden or hidden by
 * the design-system) so consumers get access to Radix built-ins like
 * `truncate`, `align`, `wrap`, `highContrast`, plus standard HTML
 * attributes.
 */
export interface TextProps
  extends Omit<
    RadixTextProps,
    | 'color'
    | 'variant'
    | 'as'
    | 'size'
    | 'weight'
    | 'trim'
    | 'asChild'
    | 'm'
    | 'mx'
    | 'my'
    | 'mt'
    | 'mr'
    | 'mb'
    | 'ml'
  > {
  /** Typographic variant from the design-system scale. Defaults to `bodyMd`. */
  variant?: TextVariant | DeprecatedTextVariant;
  /** Override the rendered HTML element (e.g. `h1`, `p`, `label`). */
  as?: TextElement;
  /** Semantic text color. Defaults to `default`. */
  color?: TextColor;
  /** Associates a label (`as="label"`) with a control id. */
  htmlFor?: string;
  children: ReactNode;
}
