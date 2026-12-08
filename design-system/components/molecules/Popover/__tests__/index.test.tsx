import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Popover from '../index';

const setup = (contentProps = {}) =>
  render(
    <Popover.Root>
      <Popover.Trigger>Open</Popover.Trigger>
      <Popover.Content data-testid="panel" {...contentProps}>
        <Popover.Header
          title="Assign technician"
          description="Pick one person"
          closable
          closeLabel="Close"
        />
        <div>Body</div>
        <Popover.Footer>
          <button type="button">Save</button>
        </Popover.Footer>
      </Popover.Content>
    </Popover.Root>,
  );

describe('Popover', () => {
  it('is closed until the trigger is clicked', async () => {
    setup();
    expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByTestId('panel')).toBeInTheDocument();
    expect(screen.getByText('Assign technician')).toBeInTheDocument();
    expect(screen.getByText('Pick one person')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('closes with Escape', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
  });

  it('closes with the × button', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
  });

  it('works controlled', async () => {
    const onOpenChange = jest.fn();
    render(
      <Popover.Root open onOpenChange={onOpenChange}>
        <Popover.Trigger>Open</Popover.Trigger>
        <Popover.Content data-testid="panel">Body</Popover.Content>
      </Popover.Root>,
    );
    expect(screen.getByTestId('panel')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it.each(['sm', 'md', 'lg'] as const)('renders size %s', async (size) => {
    setup({ size });
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByTestId('panel')).toBeInTheDocument();
  });
});
