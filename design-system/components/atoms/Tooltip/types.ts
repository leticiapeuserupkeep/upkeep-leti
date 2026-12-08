import type React from 'react';
import type { ReactElement, ReactNode } from 'react';

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';

export interface TooltipProps {
  /** What the tooltip says. Short: a name, a hint, the full text of a cut-off label. */
  content: ReactNode;
  /** The trigger (rendered with `asChild`): it must take a ref and focus. */
  children: ReactElement;
  /** @default 'top' */
  side?: TooltipSide;
  /** @default 'center' */
  align?: 'start' | 'center' | 'end';
  /** `dark` (Figma Base) on light pages; `light` (Figma Opposite) on dark surfaces. @default 'dark' */
  tone?: 'dark' | 'light';
  /** Wait before opening, in ms. @default 200 */
  delay?: number;
  /** @default 240 (px) */
  maxWidth?: number;
  /**
   * Lines shown before the text is cut with "…". Keeps a long text from
   * making a huge tooltip. @default 6
   */
  maxLines?: number;
  /** Hide the arrow. */
  noArrow?: boolean;
  /** Render nothing extra: just the trigger. */
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  'data-testid'?: string;
}

export interface TooltipGroupProps {
  children: React.ReactNode;
  /** Wait before the first tooltip opens, in ms. @default 200 */
  delay?: number;
  /**
   * After one tooltip closed, moving to another trigger within this time opens
   * it at once (no wait). @default 300
   */
  skipDelay?: number;
}
