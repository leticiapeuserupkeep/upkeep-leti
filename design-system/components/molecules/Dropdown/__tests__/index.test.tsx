import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IconButton } from 'design-system/components/atoms/Button';
import Dropdown from '../index';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  HTMLElement.prototype.scrollIntoView = jest.fn();
  HTMLElement.prototype.releasePointerCapture = jest.fn();
  HTMLElement.prototype.hasPointerCapture = jest.fn();
});

const Menu = ({ onEdit = jest.fn(), onDelete = jest.fn() }) => (
  <Dropdown.Root>
    <Dropdown.Trigger>
      <IconButton
        icon={<span aria-hidden>⋯</span>}
        aria-label="More actions"
        tooltip={false}
      />
    </Dropdown.Trigger>
    <Dropdown.Content data-testid="menu">
      <Dropdown.Item
        onSelect={onEdit}
        description="Change the details"
        shortcut="⌘ E"
        leadingIcon={<svg data-testid="edit-icon" />}
      >
        Edit
      </Dropdown.Item>
      <Dropdown.Item disabled>Archive</Dropdown.Item>
      <Dropdown.Separator />
      <Dropdown.Item variant="destructive" onSelect={onDelete}>
        Delete
      </Dropdown.Item>
    </Dropdown.Content>
  </Dropdown.Root>
);

describe('Dropdown', () => {
  it('wraps the trigger without adding another button and opens the menu', async () => {
    render(<Menu />);
    expect(screen.getAllByRole('button')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Edit/ })).toHaveTextContent(
      'Change the details',
    );
    expect(screen.getByText('⌘ E')).toBeInTheDocument();
    expect(screen.getByTestId('edit-icon')).toBeInTheDocument();
  });

  it('runs an item and closes', async () => {
    const onDelete = jest.fn();
    render(<Menu onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalled();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('does not run a disabled item', async () => {
    render(<Menu />);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    expect(screen.getByRole('menuitem', { name: 'Archive' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('moves with the arrow keys and picks with Enter', async () => {
    const onEdit = jest.fn();
    render(<Menu onEdit={onEdit} />);
    screen.getByRole('button', { name: 'More actions' }).focus();
    // Opening with the keyboard focuses the first item.
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: /Edit/ })).toHaveFocus();
    // The disabled Archive is skipped.
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{Enter}');
    expect(onEdit).toHaveBeenCalled();
  });

  it('checkbox and radio items report their state', async () => {
    const onCheckedChange = jest.fn();
    const onValueChange = jest.fn();
    render(
      <Dropdown.Root defaultOpen>
        <Dropdown.Trigger>
          <button type="button">Open</button>
        </Dropdown.Trigger>
        <Dropdown.Content size="sm" data-testid="menu">
          <Dropdown.Label>Layout</Dropdown.Label>
          <Dropdown.RadioGroup value="table" onValueChange={onValueChange}>
            <Dropdown.RadioItem value="table">Table</Dropdown.RadioItem>
            <Dropdown.RadioItem value="board">Board</Dropdown.RadioItem>
          </Dropdown.RadioGroup>
          <Dropdown.CheckboxItem
            checked={false}
            onCheckedChange={onCheckedChange}
          >
            Asset
          </Dropdown.CheckboxItem>
        </Dropdown.Content>
      </Dropdown.Root>,
    );
    expect(screen.getByTestId('menu')).toHaveAttribute('data-size', 'sm');
    expect(
      screen.getByRole('menuitemradio', { name: 'Table' }),
    ).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Board' }));
    expect(onValueChange).toHaveBeenCalledWith('board');
  });

  it('reserves leading and trailing slots so mixed rows align', async () => {
    render(
      <Dropdown.Root defaultOpen>
        <Dropdown.Trigger>
          <button type="button">Open</button>
        </Dropdown.Trigger>
        <Dropdown.Content data-testid="menu">
          <Dropdown.Item leadingIcon={<span data-testid="row-icon" />}>
            With icon
          </Dropdown.Item>
          <Dropdown.Item data-testid="plain-row">Plain</Dropdown.Item>
          <Dropdown.Sub>
            <Dropdown.SubTrigger data-testid="sub-trigger">
              Submenu
            </Dropdown.SubTrigger>
            <Dropdown.SubContent>
              <Dropdown.Item>Nested</Dropdown.Item>
            </Dropdown.SubContent>
          </Dropdown.Sub>
        </Dropdown.Content>
      </Dropdown.Root>,
    );
    const menu = screen.getByTestId('menu');
    expect(menu).toHaveAttribute('data-panel-reserve-leading', 'true');
    expect(menu).toHaveAttribute('data-panel-reserve-trailing', 'true');
    expect(
      screen
        .getByTestId('plain-row')
        .querySelector('[data-item-icon-placeholder]'),
    ).toBeInTheDocument();
    expect(
      screen
        .getByTestId('plain-row')
        .querySelector('[data-item-trailing-placeholder]'),
    ).toBeInTheDocument();
  });

  it('renders a trailing badge on an item', async () => {
    render(
      <Dropdown.Root>
        <Dropdown.Trigger>
          <IconButton
            icon={<span aria-hidden>⋯</span>}
            aria-label="More actions"
            tooltip={false}
          />
        </Dropdown.Trigger>
        <Dropdown.Content>
          <Dropdown.Item trailing={<span data-testid="status-tag">New</span>}>
            In progress
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Root>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    expect(screen.getByTestId('status-tag')).toHaveTextContent('New');
  });

  it('checkbox item toggles', async () => {
    const onCheckedChange = jest.fn();
    render(
      <Dropdown.Root defaultOpen>
        <Dropdown.Trigger>
          <button type="button">Open</button>
        </Dropdown.Trigger>
        <Dropdown.Content>
          <Dropdown.CheckboxItem
            checked={false}
            onCheckedChange={onCheckedChange}
          >
            Asset
          </Dropdown.CheckboxItem>
        </Dropdown.Content>
      </Dropdown.Root>,
    );
    await userEvent.click(
      screen.getByRole('menuitemcheckbox', { name: 'Asset' }),
    );
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
