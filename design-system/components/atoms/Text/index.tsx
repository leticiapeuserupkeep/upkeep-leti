import React, { forwardRef, useMemo } from 'react';
import { Text as RadixText } from '@radix-ui/themes';
import { TEXT_VARIANTS, COLOR_MAP } from './constants';
import type { TextProps, TextElement } from './types';

/**
 * Polymorphic Text component that maps design-system typographic variants
 * (synced from Figma via `text-tokens.css`) to their correct font-size,
 * line-height, and font-weight tokens.
 *
 * Built on top of Radix UI Text via `asChild`, inheriting its accessibility
 * defaults, theme context, and built-in props (truncate, align, trim, wrap,
 * highContrast, etc.) while supporting any HTML element via the `as` prop.
 *
 * @example
 * <Text variant="headingHuge" as="h1">Page Title</Text>
 * <Text variant="bodyMd" color="subtle">Supporting copy</Text>
 * <Text variant="labelMd" as="label" truncate>Overflowing label...</Text>
 */
export const Text = forwardRef<HTMLElement, TextProps>(
  (
    { variant = 'bodyMd', as, color = 'default', style, children, ...rest },
    ref,
  ) => {
    const config = TEXT_VARIANTS[variant];
    const Tag: TextElement = as ?? config.defaultAs;

    const variantStyle = useMemo<React.CSSProperties>(
      () => ({
        fontSize: config.fontSize,
        lineHeight: config.lineHeight,
        fontWeight: config.fontWeight,
        color: COLOR_MAP[color],
        margin: 0,
        ...style,
      }),
      [config, color, style],
    );

    return (
      <RadixText asChild style={variantStyle} {...rest}>
        <Tag ref={ref as React.Ref<never>}>{children}</Tag>
      </RadixText>
    );
  },
);

Text.displayName = 'Text';
