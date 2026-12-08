import type { CSSProperties, ReactNode } from 'react';
import type { DialogSide, DialogSize, DialogStatus } from './constants';

export type { DialogSide, DialogSize, DialogStatus };

export interface DialogRootProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * `alertdialog` for confirmations: it does not close on an outside click,
   * and focus starts on Cancel. Use `ConfirmDialog` rather than setting it
   * by hand.
   * @default 'dialog'
   */
  role?: 'dialog' | 'alertdialog';
  children?: ReactNode;
}

export interface DialogContentProps {
  /**
   * `center` is a dialog. `right` / `left` makes a drawer: a full-height panel
   * on that window edge (sm 400 · md 480 · lg 640 wide) that slides in.
   * Prefer `Drawer.Content`. @default 'center'
   */
  side?: DialogSide;
  /**
   * Width: sm 440 (confirmations) · md 560 (forms) · lg 720 (tables, detail).
   * Same spacing at every size; height is 200px min and 720px max, then the
   * body scrolls. @default 'md'
   */
  size?: DialogSize;
  /**
   * Drawers only: drag the inner edge (or use the arrow keys on it) to change
   * the width. Starts at the `size` width. @default true
   */
  resizable?: boolean;
  /**
   * Keep the dialog open on a click outside it (forms with unsaved input).
   * Escape still closes. Always on for `alertdialog`.
   */
  preventOutsideClose?: boolean;
  /** Required when there is no `Dialog.Header` (no visible title). */
  'aria-label'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface DialogHeaderProps {
  title: ReactNode;
  /** Optional line under the title (context, not the main text). */
  subtitle?: ReactNode;
  /** Result dialogs: a status icon left of the title. */
  status?: DialogStatus;
  /**
   * Shows a close (X) button in the top-right corner. On by default; off by
   * default for `alertdialog` (ConfirmDialog), where Cancel is the way out.
   */
  closeButton?: boolean;
  /** Accessible name of the close button. @default 'Close' */
  closeLabel?: string;
  'data-testid'?: string;
}

export interface DialogDescriptionProps {
  children?: ReactNode;
  'data-testid'?: string;
}

export interface DialogBodyProps {
  children?: ReactNode;
  className?: string;
  'data-testid'?: string;
}

export interface DialogFooterProps {
  /** @default 'end' (Cancel then the main action, on the right) */
  align?: 'end' | 'center' | 'between';
  /**
   * An optional action on the left, apart from Cancel and the main action:
   * a text-only button (`variant="ghost"`), e.g. "Download template".
   */
  start?: ReactNode;
  children?: ReactNode;
  className?: string;
  'data-testid'?: string;
}
