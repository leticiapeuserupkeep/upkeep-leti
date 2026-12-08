import type { HTMLAttributes, ReactNode } from 'react';
import type { BadgeSize } from '../Badge/types';

/** Same scale as Badge and Button: xs 20 · sm 24 · md 32 ✦ · lg 40 · xl 48. */
export type ChipSize = BadgeSize;

export interface ChipProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'onClick'> {
  /** The label. Truncates with an ellipsis when the chip is narrower. */
  children: ReactNode;
  /** Chosen state: soft blue. Only meaningful for a chip you can click. @default false */
  selected?: boolean;
  /** Makes the label a button (toggle). Without it the chip is plain content. */
  onClick?: () => void;
  /** Adds the × button. Needs `removeLabel`. */
  onRemove?: () => void;
  /** Accessible name of the × button ("Remove Plumbing"). */
  removeLabel?: string;
  /** Icon, dot or avatar before the label. Decorative. Icons draw from 10px (xs) to 20px (xl). */
  leadingIcon?: ReactNode;
  /** Icon after the label (a chevron, a lock). Decorative; replaced by the × when `onRemove` is set. */
  trailingIcon?: ReactNode;
  disabled?: boolean;
  size?: ChipSize;
  'data-testid'?: string;
}
