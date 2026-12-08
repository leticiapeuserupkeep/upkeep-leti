import type { HTMLAttributes } from 'react';

/** Same sizes as Avatar: xs 24 · sm 28 · md 32 ✦ · lg 40 · xl 48. Always square. */
export type ThumbnailSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ThumbnailProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The image. Without it, or if it fails, a gray image icon shows. */
  src?: string;
  /** Describes the image (alt text and tooltip title). Empty when decorative. */
  alt?: string;
  /** @default 'md' */
  size?: ThumbnailSize;
}

export interface ThumbnailItem {
  id: string;
  src?: string;
  alt?: string;
}

export interface ThumbnailStackProps {
  items: ThumbnailItem[];
  /** Thumbnails shown before "+N". @default 2 */
  max?: number;
  /** @default 'md' */
  size?: ThumbnailSize;
  'data-testid'?: string;
}
