import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SegmentedControl from '../index';

const renderControl = (
  props: Partial<React.ComponentProps<typeof SegmentedControl.Root>> = {},
) =>
  render(
    <SegmentedControl.Root
      aria-label="View"
      defaultValue="list"
      data-testid="seg"
      {...props}
    >
      <SegmentedControl.Item value="list">List</SegmentedControl.Item>
      <SegmentedControl.Item value="board" icon={<svg data-testid="icon" />}>
        Board
      </SegmentedControl.Item>
      <SegmentedControl.Item value="map" disabled>
        Map
      </SegmentedControl.Item>
    </SegmentedControl.Root>,
  );

describe('SegmentedControl', () => {
  it('renders the options with the default one selected', () => {
    renderControl();
    expect(screen.getByRole('radio', { name: 'List' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Board' })).not.toBeChecked();
  });

  it('selects another option on click and reports the value', async () => {
    const onValueChange = jest.fn();
    renderControl({ onValueChange });
    await userEvent.click(screen.getByRole('radio', { name: 'Board' }));
    expect(onValueChange).toHaveBeenCalledWith('board');
    expect(screen.getByRole('radio', { name: 'Board' })).toBeChecked();
  });

  it('keeps one option on when the selected one is clicked again', async () => {
    const onValueChange = jest.fn();
    renderControl({ onValueChange });
    await userEvent.click(screen.getByRole('radio', { name: 'List' }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { name: 'List' })).toBeChecked();
  });

  it('works controlled', () => {
    renderControl({ value: 'board', defaultValue: undefined });
    expect(screen.getByRole('radio', { name: 'Board' })).toBeChecked();
  });

  it('does not select a disabled option', async () => {
    const onValueChange = jest.fn();
    renderControl({ onValueChange });
    await userEvent.click(screen.getByRole('radio', { name: 'Map' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('moves with the arrow keys', async () => {
    renderControl();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Board' })).toHaveFocus();
  });

  it('renders the icon and exposes the size', () => {
    renderControl({ size: 'sm' });
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByTestId('seg')).toHaveAttribute('data-size', 'sm');
  });
});
