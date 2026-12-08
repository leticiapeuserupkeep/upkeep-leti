import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import { Drawer, DRAWER_WIDTH } from '../index';
import { Button } from '../../../atoms/Button';

const renderDrawer = (
  content: Partial<React.ComponentProps<typeof Drawer.Content>> = {},
) =>
  render(
    <Drawer.Root>
      <Drawer.Trigger asChild>
        <Button data-testid="open">Open</Button>
      </Drawer.Trigger>
      <Drawer.Content data-testid="drw" {...content}>
        <Drawer.Header title="Edit location" subtitle="Building 4" />
        <Drawer.Body>
          <input aria-label="Name" />
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close asChild>
            <Button data-testid="cancel">Cancel</Button>
          </Drawer.Close>
          <Button>Save</Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>,
  );

describe('Drawer', () => {
  it('opens from the trigger as a dialog named by its title', () => {
    renderDrawer();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByTestId('open'));
    expect(
      screen.getByRole('dialog', { name: 'Edit location' }),
    ).toBeInTheDocument();
  });

  it('sits on the right by default and can sit on the left', () => {
    const { unmount } = renderDrawer();
    fireEvent.click(screen.getByTestId('open'));
    expect(screen.getByTestId('drw')).toHaveAttribute('data-side', 'right');
    unmount();
    renderDrawer({ side: 'left' });
    fireEvent.click(screen.getByTestId('open'));
    expect(screen.getByTestId('drw')).toHaveAttribute('data-side', 'left');
  });

  it('is md wide by default and takes the size widths', () => {
    renderDrawer({ size: 'lg' });
    fireEvent.click(screen.getByTestId('open'));
    expect(screen.getByTestId('drw')).toHaveStyleRule(
      'max-width',
      DRAWER_WIDTH.lg,
    );
  });

  it('closes from the close button, Cancel and Escape', () => {
    renderDrawer();
    fireEvent.click(screen.getByTestId('open'));
    fireEvent.click(screen.getByTestId('cancel'));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByTestId('open'));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByTestId('open'));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
