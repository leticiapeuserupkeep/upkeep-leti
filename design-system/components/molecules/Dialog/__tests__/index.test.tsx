import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import 'jest-styled-components';
import { Dialog } from '../index';
import { Button } from '../../../atoms/Button';

const renderDialog = (
  content: Partial<React.ComponentProps<typeof Dialog.Content>> = {},
  header: Partial<React.ComponentProps<typeof Dialog.Header>> = {},
) =>
  render(
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button data-testid="open">Open</Button>
      </Dialog.Trigger>
      <Dialog.Content data-testid="dlg" {...content}>
        <Dialog.Header
          title="Rename checklist"
          subtitle="Checklist settings"
          {...header}
        />
        <Dialog.Body>
          <Dialog.Description>Shown on every work order</Dialog.Description>
          <input aria-label="Name" />
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button data-testid="cancel">Cancel</Button>
          </Dialog.Close>
          <Button>Save</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>,
  );

describe('Dialog', () => {
  it('opens from the trigger, named by the title and described by the subtitle and body text', () => {
    renderDialog();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByTestId('open'));
    const dialog = screen.getByRole('dialog', { name: 'Rename checklist' });
    expect(dialog).toHaveAccessibleDescription(
      'Checklist settings Shown on every work order',
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Rename checklist' }),
    ).toBeInTheDocument();
  });

  it('has no description link when there is no subtitle or body text', () => {
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Content>
          <Dialog.Header title="Rename checklist" />
        </Dialog.Content>
      </Dialog.Root>,
    );
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-describedby');
  });

  it('closes with Escape and with Dialog.Close, and returns focus to the trigger', async () => {
    renderDialog();
    screen.getByTestId('open').focus(); // jsdom: a click does not focus
    fireEvent.click(screen.getByTestId('open'));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(screen.getByTestId('open')).toHaveFocus()); // restored after a tick
    fireEvent.click(screen.getByTestId('open'));
    fireEvent.click(screen.getByTestId('cancel'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows a close button by default, with its label', () => {
    renderDialog({}, { closeLabel: 'Cerrar', 'data-testid': 'hdr' });
    fireEvent.click(screen.getByTestId('open'));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('status headers show the icon and a close button by default', () => {
    renderDialog({}, { status: 'success' });
    fireEvent.click(screen.getByTestId('open'));
    expect(
      document.querySelector('[data-status="success"]'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('size sets the width; height has a min and a max', () => {
    renderDialog({ size: 'lg' });
    fireEvent.click(screen.getByTestId('open'));
    const panel = screen.getByTestId('dlg');
    expect(panel).toHaveStyleRule('max-width', '720px');
    expect(panel).toHaveStyleRule('min-height', '200px');
    expect(panel).toHaveStyleRule(
      'max-height',
      'min(720px, calc(100dvh - 2 * var(--space-xl)))',
    );
    expect(panel).toHaveStyleRule('z-index', undefined);
    expect(screen.getByTestId('dlg-overlay')).toHaveStyleRule(
      'z-index',
      'var(--layer-popover)',
    );
  });

  it('can be named with aria-label when there is no header', () => {
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Content aria-label="Photo viewer">
          <Dialog.Body>photo</Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>,
    );
    expect(
      screen.getByRole('dialog', { name: 'Photo viewer' }),
    ).toBeInTheDocument();
  });

  it('hides the close button when asked', () => {
    renderDialog({}, { closeButton: false });
    fireEvent.click(screen.getByTestId('open'));
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('alertdialog role for confirmations, without a close button', () => {
    render(
      <Dialog.Root role="alertdialog" defaultOpen>
        <Dialog.Content>
          <Dialog.Header title="Delete?" />
        </Dialog.Content>
      </Dialog.Root>,
    );
    expect(
      screen.getByRole('alertdialog', { name: 'Delete?' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });
});
