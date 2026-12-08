/**
 * Dialog width. One spacing for every size (the DS `md` density); only the
 * width changes. Groups the widths screens use today (420–440, 480–560, 720).
 */
export const DIALOG_SIZES = ['sm', 'md', 'lg'] as const;
export type DialogSize = (typeof DIALOG_SIZES)[number];

export const DIALOG_WIDTH: Record<DialogSize, string> = {
  /** Confirmations, short questions. */
  sm: '440px',
  /** Forms. Default. */
  md: '560px',
  /** Tables, lists, detail. */
  lg: '720px',
};

/** Every dialog is at least this tall: header and footer never look cramped. */
export const DIALOG_MIN_HEIGHT = '200px';

/** Past this the body scrolls; header and footer stay put. */
export const DIALOG_MAX_HEIGHT =
  'min(720px, calc(100dvh - 2 * var(--space-xl)))';

export const DIALOG_STATUSES = ['success', 'warning', 'danger'] as const;
export type DialogStatus = (typeof DIALOG_STATUSES)[number];

/** Where the panel sits: centered (dialog) or on a window edge (drawer). */
export type DialogSide = 'center' | 'left' | 'right';

/** Drawer width by `size` (a drawer is as tall as the window). */
export const DRAWER_WIDTH: Record<DialogSize, string> = {
  /** Quick edit, filters. */
  sm: '400px',
  /** Forms and details. Default. */
  md: '480px',
  /** Long forms, side-by-side content. */
  lg: '640px',
};
