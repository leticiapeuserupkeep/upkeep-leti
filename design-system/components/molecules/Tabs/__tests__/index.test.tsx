import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Tabs from '../index';

const renderTabs = (
  props: Partial<React.ComponentProps<typeof Tabs.Root>> = {},
  listProps = {},
) =>
  render(
    <Tabs.Root defaultValue="default" data-testid="tabs" {...props}>
      <Tabs.List data-testid="tabs-list" {...listProps}>
        <Tabs.Trigger value="default" data-testid="tab-default">
          Default
        </Tabs.Trigger>
        <Tabs.Trigger
          value="vehicleLinks"
          icon={<svg data-testid="tab-icon" />}
        >
          Vehicle Links
        </Tabs.Trigger>
        <Tabs.Trigger value="logs" disabled>
          Logs
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="default">Default content</Tabs.Content>
      <Tabs.Content value="vehicleLinks">Vehicle links content</Tabs.Content>
      <Tabs.Content value="logs">Logs content</Tabs.Content>
    </Tabs.Root>,
  );

describe('Tabs', () => {
  it('renders tabs and the selected panel', () => {
    renderTabs();
    expect(screen.getByRole('tab', { name: 'Default' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: 'Vehicle Links' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(screen.getByText('Default content')).toBeInTheDocument();
    expect(screen.getByTestId('tab-icon')).toBeInTheDocument();
  });

  it('switches panels on click', async () => {
    const onValueChange = jest.fn();
    renderTabs({ onValueChange });
    await userEvent.click(screen.getByRole('tab', { name: 'Vehicle Links' }));
    expect(onValueChange).toHaveBeenCalledWith('vehicleLinks');
    expect(screen.getByText('Vehicle links content')).toBeInTheDocument();
  });

  it('moves with the arrow keys and skips disabled tabs', async () => {
    renderTabs();
    screen.getByRole('tab', { name: 'Default' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Vehicle Links' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Default' })).toHaveFocus();
  });

  it('does not select a disabled tab', () => {
    renderTabs();
    const logs = screen.getByRole('tab', { name: 'Logs' });
    expect(logs).toBeDisabled();
    fireEvent.mouseDown(logs);
    expect(logs).toHaveAttribute('aria-selected', 'false');
  });

  it('marks the size on the root', () => {
    renderTabs({ size: 'sm' });
    expect(screen.getByTestId('tabs')).toHaveAttribute('data-size', 'sm');
  });
});
