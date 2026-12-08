import React, { forwardRef } from 'react';
import { Bar, Corner, Root, Thumb, Viewport } from './styled';
import type { ScrollAreaProps } from './types';

/**
 * A scrollable region with the DS scroll bar: a slim 4px thumb that grows its
 * hit area to 8px, neutral gray, darker on hover. It replaces the browser bar
 * inside panels, lists and menus (the page itself keeps the native one).
 *
 * Give it a size: `maxHeight` for a vertical list, or a width for a
 * horizontal strip.
 *
 * @example
 * <ScrollArea maxHeight={240}>{items}</ScrollArea>
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  (
    {
      children,
      orientation = 'vertical',
      barVisibility = 'hover',
      maxHeight,
      style,
      'data-testid': testId,
      dir,
      ...rest
    },
    ref,
  ) => {
    const type = barVisibility;
    const vertical = orientation !== 'horizontal';
    const horizontal = orientation !== 'vertical';
    return (
      <Root
        ref={ref}
        type={type}
        data-testid={testId}
        style={{ maxHeight, ...style }}
        dir={dir as 'ltr' | 'rtl' | undefined}
        {...rest}
      >
        <Viewport>{children}</Viewport>
        {vertical && (
          <Bar orientation="vertical">
            <Thumb />
          </Bar>
        )}
        {horizontal && (
          <Bar orientation="horizontal">
            <Thumb />
          </Bar>
        )}
        {vertical && horizontal && <Corner />}
      </Root>
    );
  },
);
ScrollArea.displayName = 'ScrollArea';

export type {
  ScrollAreaProps,
  ScrollAreaOrientation,
  ScrollAreaBarVisibility,
} from './types';
export default ScrollArea;
