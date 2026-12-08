import type { AnchorHTMLAttributes } from 'react';

/** accent = action blue (default) · neutral = same color as the text around it. */
export type LinkIntent = 'accent' | 'neutral';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** @default 'accent' */
  intent?: LinkIntent;
  /**
   * Underline always, not only on hover. Use it when the link sits inside a
   * paragraph and color alone would be the only cue. @default false
   */
  underline?: boolean;
  /**
   * Open in a new tab. Adds `target="_blank"`, `rel="noopener noreferrer"`
   * and a small arrow icon. @default false
   */
  external?: boolean;
  /**
   * Render the child element (a router `Link`, for example) instead of an
   * `<a>`, keeping the style. @default false
   */
  asChild?: boolean;
  'data-testid'?: string;
}
