import React, { forwardRef } from 'react';
import { Text } from '../Text';
import { Label, Line, Root, Rule } from './styled';
import type { DividerProps } from './types';

/**
 * A thin line that separates groups of content, horizontal (default) or
 * vertical, with an optional short label on it ("or", "Today") at the start,
 * center or end. 1px, neutral border color.
 *
 * Prefer spacing when groups are already clear; use a Divider where the
 * separation needs to be seen. A vertical Divider takes the height of its
 * row (put it in a flex row with a height).
 *
 * @example
 * <Divider />
 * <Divider label="or" />
 * <Divider orientation="vertical" decorative />
 */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  (
    {
      orientation = 'horizontal',
      label,
      labelAlign = 'center',
      decorative = false,
      ...rest
    },
    ref,
  ) => {
    if (!label) {
      return (
        <Line
          ref={ref}
          $orientation={orientation}
          orientation={orientation}
          decorative={decorative}
          {...rest}
        />
      );
    }
    return (
      <Root
        ref={ref}
        $orientation={orientation}
        role="separator"
        aria-orientation={orientation}
        aria-label={label}
        {...rest}
      >
        <Rule $orientation={orientation} $short={labelAlign === 'start'} />
        <Label $orientation={orientation} aria-hidden>
          <Text variant="caption" color="subtle" as="span">
            {label}
          </Text>
        </Label>
        <Rule $orientation={orientation} $short={labelAlign === 'end'} />
      </Root>
    );
  },
);
Divider.displayName = 'Divider';

export type {
  DividerLabelAlign,
  DividerOrientation,
  DividerProps,
} from './types';
export default Divider;
