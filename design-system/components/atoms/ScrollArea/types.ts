import type { HTMLAttributes } from 'react';

/** Which directions scroll. @default 'vertical' */
export type ScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';

/**
 * When the bar shows: `hover` when the pointer is over the area or while
 * scrolling (default) · `auto` only when the content overflows · `always`.
 */
export type ScrollAreaBarVisibility = 'hover' | 'auto' | 'always';

export interface ScrollAreaProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: React.ReactNode;
  /** @default 'vertical' */
  orientation?: ScrollAreaOrientation;
  /** @default 'hover' */
  barVisibility?: ScrollAreaBarVisibility;
  /** The area needs a height (or width) to overflow: pass it here or in `style`. */
  maxHeight?: number | string;
  'data-testid'?: string;
}
