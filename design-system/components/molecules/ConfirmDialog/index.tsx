import React, { useCallback, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '../../atoms/Button';
import { Dialog } from '../Dialog';
import type { DialogSize } from '../Dialog';

export interface ConfirmDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog (rendered with `asChild`), e.g. a Button. */
  trigger?: ReactNode;
  /** A question or a short statement: "Delete this checklist?" */
  title: ReactNode;
  /** What happens, and whether it can be undone. */
  description?: ReactNode;
  /** Extra content in the body, under the description (a list of affected items…). */
  children?: ReactNode;
  /** A verb for what happens: "Delete", "Discard", "Unlink". */
  confirmLabel: string;
  /** @default 'Cancel' */
  cancelLabel?: string;
  /** `danger` for actions that delete or cannot be undone. @default 'base' */
  intent?: 'base' | 'danger';
  /**
   * Runs on confirm. Return a promise to keep the dialog open with a busy
   * button until it settles: it closes when it resolves, stays open when it
   * rejects (show the error from your handler).
   */
  onConfirm: () => void | Promise<unknown>;
  confirmDisabled?: boolean;
  /** Width: sm 440 · md 560 · lg 720. @default 'sm' */
  size?: DialogSize;
  'data-testid'?: string;
}

/**
 * "Are you sure?" dialog. An `alertdialog`: focus starts on Cancel, it does
 * not close on an outside click, and it cannot be closed while confirming.
 *
 * Replaces `DeleteModal`, `DiscardFormModal` and the hand-made Radix
 * AlertDialog confirmations.
 */
export const ConfirmDialog = ({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = 'Cancel',
  intent = 'base',
  onConfirm,
  confirmDisabled = false,
  size = 'sm',
  'data-testid': testId,
}: ConfirmDialogProps) => {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const setOpen = useCallback(
    (next: boolean) => {
      if (busyRef.current && !next) return; // no closing mid-confirm
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const confirm = async () => {
    if (busyRef.current) return; // double click
    const result = onConfirm();
    if (!result || typeof (result as Promise<unknown>).then !== 'function') {
      setOpen(false);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      await result;
      busyRef.current = false;
      setOpen(false);
    } catch {
      // Stays open so the person can retry or cancel.
      busyRef.current = false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog.Root role="alertdialog" open={open} onOpenChange={setOpen}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Content size={size} data-testid={testId}>
        <Dialog.Header title={title} />
        {(description || children) && (
          <Dialog.Body>
            {description && (
              <Dialog.Description>{description}</Dialog.Description>
            )}
            {children}
          </Dialog.Body>
        )}
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button
              variant="outline"
              intent="neutral"
              disabled={busy}
              data-testid={testId ? `${testId}-cancel` : undefined}
            >
              {cancelLabel}
            </Button>
          </Dialog.Close>
          <Button
            // Figma: danger confirmations use the outline danger button.
            variant={intent === 'danger' ? 'outline' : 'solid'}
            intent={intent}
            loading={busy}
            disabled={confirmDisabled}
            onClick={confirm}
            data-testid={testId ? `${testId}-confirm` : undefined}
          >
            {confirmLabel}
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
};
