import React, { forwardRef } from 'react';
import { Range, Root, Thumb, Track } from './styled';
import type { SliderProps } from './types';

/**
 * Picks a number, or a from–to range, on a scale by dragging a thumb or with
 * the arrow keys. Pass one value for a single thumb or two for a range.
 * Horizontal or vertical, sizes sm · md · lg.
 *
 * Best for approximate or continuous values (a cost, a time range, a
 * percentage). When the exact number matters, pair it with an Input.
 *
 * Give it an `aria-label`: in a range the thumbs read "<label> minimum" and
 * "<label> maximum".
 *
 * @example
 * <Slider aria-label="Budget" defaultValue={[40]} />
 * <Slider aria-label="Price" defaultValue={[20, 80]} />
 */
export const Slider = forwardRef<HTMLSpanElement, SliderProps>(
  (
    {
      value,
      defaultValue,
      size = 'md',
      orientation = 'horizontal',
      'aria-label': ariaLabel,
      'data-testid': testId,
      ...rest
    },
    ref,
  ) => {
    const count = (value ?? defaultValue ?? [0]).length;
    const label = (index: number) => {
      if (!ariaLabel) return undefined;
      if (count < 2) return ariaLabel;
      return `${ariaLabel} ${index === 0 ? 'minimum' : 'maximum'}`;
    };
    return (
      <Root
        ref={ref}
        $size={size}
        orientation={orientation}
        value={value}
        defaultValue={value === undefined ? defaultValue ?? [0] : undefined}
        data-testid={testId}
        {...rest}
      >
        <Track $size={size}>
          <Range />
        </Track>
        {Array.from({ length: count }, (_, index) => (
          <Thumb
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            $size={size}
            aria-label={label(index)}
            data-testid={testId ? `${testId}-thumb-${index}` : undefined}
          />
        ))}
      </Root>
    );
  },
);
Slider.displayName = 'Slider';

export type { SliderProps, SliderOrientation, SliderSize } from './types';
export default Slider;
