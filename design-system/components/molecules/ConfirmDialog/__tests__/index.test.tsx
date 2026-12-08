import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import { ConfirmDialog } from '../index';

const setup = (
  props: Partial<React.ComponentProps<typeof ConfirmDialog>> = {},
) => {
  const onOpenChange = jest.fn();
  render(
    <ConfirmDialog
      defaultOpen
      title="Delete this checklist?"
      description="This cannot be undone."
      confirmLabel="Delete"
      intent="danger"
      onConfirm={() => {}}
      onOpenChange={onOpenChange}
      data-testid="checklist-delete"
      {...props}
    />,
  );
  return { onOpenChange };
};

describe('ConfirmDialog', () => {
  it('is an alertdialog with focus on Cancel', () => {
    setup();
    const dialog = screen.getByRole('alertdialog', {
      name: 'Delete this checklist?',
    });
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
    expect(screen.getByTestId('checklist-delete-cancel')).toHaveFocus();
  });

  it('confirms and closes', () => {
    const onConfirm = jest.fn();
    const { onOpenChange } = setup({ onConfirm });
    fireEvent.click(screen.getByTestId('checklist-delete-confirm'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('cancel closes without confirming', () => {
    const onConfirm = jest.fn();
    setup({ onConfirm });
    fireEvent.click(screen.getByTestId('checklist-delete-cancel'));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('async: busy until resolved, ignores double clicks and Escape, then closes', async () => {
    let resolve!: () => void;
    const onConfirm = jest.fn(
      () =>
        new Promise<void>((r) => {
          resolve = r;
        }),
    );
    setup({ onConfirm });
    const confirm = screen.getByTestId('checklist-delete-confirm');
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByTestId('checklist-delete-cancel')).toBeDisabled();
    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' });
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    await act(async () => {
      resolve();
    });
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('async: stays open when the promise rejects', async () => {
    let reject!: () => void;
    setup({
      onConfirm: () =>
        new Promise<void>((_, r) => {
          reject = r;
        }),
    });
    fireEvent.click(screen.getByTestId('checklist-delete-confirm'));
    await act(async () => {
      reject();
    });
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByTestId('checklist-delete-confirm')).not.toHaveAttribute(
      'aria-busy',
      'true',
    );
  });

  it('does not close on an outside click', () => {
    setup();
    fireEvent.pointerDown(screen.getByTestId('checklist-delete-overlay'));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });
});
