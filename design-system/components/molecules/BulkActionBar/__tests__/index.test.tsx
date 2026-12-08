import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { BulkActionBar } from '../index';

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

const STATUS = [
  { value: 'open', label: 'Open' },
  { value: 'done', label: 'Done' },
];

describe('BulkActionBar', () => {
  it('shows the count and clears the selection', () => {
    const onClear = jest.fn();
    render(
      <BulkActionBar
        count={2}
        actions={[]}
        onClear={onClear}
        data-testid="bar"
      />,
    );
    expect(screen.getByTestId('bar-count')).toHaveTextContent('2 selected');
    fireEvent.click(screen.getByTestId('bar-clear'));
    expect(onClear).toHaveBeenCalled();
  });

  it('draws nothing with no rows selected', () => {
    render(
      <BulkActionBar
        count={0}
        actions={[]}
        onClear={jest.fn()}
        data-testid="bar"
      />,
    );
    expect(screen.queryByTestId('bar')).toBeNull();
  });

  it('a plain action runs on click', () => {
    const onClick = jest.fn();
    render(
      <BulkActionBar
        count={1}
        onClear={jest.fn()}
        actions={[{ key: 'del', label: 'Delete', onClick }]}
        data-testid="bar"
      />,
    );
    fireEvent.click(screen.getByTestId('bar-action-del'));
    expect(onClick).toHaveBeenCalled();
  });

  it('a picker action opens the list instead of a modal and applies the choice', () => {
    const onSelect = jest.fn();
    render(
      <BulkActionBar
        count={2}
        onClear={jest.fn()}
        actions={[
          {
            key: 'status',
            label: 'Update Status',
            picker: { options: STATUS, onSelect },
          },
        ]}
        data-testid="bar"
      />,
    );
    fireEvent.click(screen.getByTestId('bar-action-status'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: 'Done' }));
    expect(onSelect).toHaveBeenCalledWith('done');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('moves actions beyond maxVisible into More', () => {
    const onClick = jest.fn();
    render(
      <BulkActionBar
        count={2}
        maxVisible={2}
        onClear={jest.fn()}
        actions={[
          { key: 'a', label: 'Update Status', onClick: jest.fn() },
          { key: 'b', label: 'Archive', onClick },
          { key: 'c', label: 'Delete', destructive: true, onClick: jest.fn() },
        ]}
        data-testid="bar"
      />,
    );
    expect(screen.getByTestId('bar-action-a')).toBeInTheDocument();
    expect(screen.queryByTestId('bar-action-b')).toBeNull();
    const more = screen.getByTestId('bar-more');
    fireEvent.pointerDown(more, { button: 0, ctrlKey: false });
    fireEvent.keyDown(more, { key: 'Enter' });
    fireEvent.click(screen.getByRole('menuitem', { name: 'Archive' }));
    expect(onClick).toHaveBeenCalled();
  });
});
