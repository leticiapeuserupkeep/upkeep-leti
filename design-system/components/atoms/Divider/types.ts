import type { HTMLAttributes } from 'react';

export type DividerOrientation = 'horizontal' | 'vertical';

/** Where the label sits on the line. @default 'center' */
export type DividerLabelAlign = 'start' | 'center' | 'end';

export interface DividerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** @default 'horizontal' */
  orientation?: DividerOrientation;
  /** Short text on the line ("or", "Today"). Also names the separator. */
  label?: string;
  /** Position of the label along the line. @default 'center' */
  labelAlign?: DividerLabelAlign;
  /**
   * Only decoration: screen readers skip it. Use it when the spacing and the
   * content already separate the groups. Ignored when there is a `label`.
   * @default false
   */
  decorative?: boolean;
  'data-testid'?: string;
}
