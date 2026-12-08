import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SortMenu } from '../index';
import type { SortValue } from '../types';

const OPTIONS = [
  { value: 'wo', label: 'WO #' },
  { value: 'due', label: 'Due date' },
];

const Demo = ({ initial = null }: { initial?: SortValue }) => {
  const [v, setV] = useState<SortValue>(initial);
  return (
    <SortMenu
      options={OPTIONS}
      value={v}
      onValueChange={setV}
      data-testid="sort"
    />
  );
};

const open = async () => {
  await userEvent.click(screen.getByTestId('sort'));
};

describe('SortMenu', () => {
  it('says Sort while nothing is sorted and names the field once it is', async () => {
    render(<Demo initial={{ key: 'due', direction: 'desc' }} />);
    expect(screen.getByTestId('sort')).toHaveTextContent('Sort: Due date');
  });

  it('cycles descending → ascending → not sorted on the row; the arrow button flips it', async () => {
    render(<Demo />);
    expect(screen.getByTestId('sort')).toHaveTextContent('Sort');
    await open();
    const row = () => screen.getByTestId('sort-option-due');
    await userEvent.click(row());
    expect(
      screen.getByRole('button', { name: 'Descending' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('sort')).toHaveTextContent('Sort: Due date');
    expect(row()).toHaveAttribute('data-state', 'checked');
    await userEvent.click(screen.getByTestId('sort-direction'));
    expect(
      screen.getByRole('button', { name: 'Ascending' }),
    ).toBeInTheDocument();
    // The arrow does not clear the sort.
    expect(screen.getByTestId('sort')).toHaveTextContent('Sort: Due date');
    // The row keeps cycling: ascending → not sorted.
    await userEvent.click(row());
    expect(screen.queryByTestId('sort-direction')).toBeNull();
    expect(screen.getByTestId('sort')).toHaveTextContent(/^Sort$/);
  });

  it('starts another field at descending', async () => {
    render(<Demo initial={{ key: 'due', direction: 'asc' }} />);
    await open();
    await userEvent.click(screen.getByTestId('sort-option-wo'));
    expect(screen.getByTestId('sort')).toHaveTextContent('Sort: WO #');
    expect(
      screen.getByRole('button', { name: 'Descending' }),
    ).toBeInTheDocument();
  });

  it('reports the next value through onValueChange', async () => {
    const onValueChange = jest.fn();
    render(
      <SortMenu
        options={OPTIONS}
        value={null}
        onValueChange={onValueChange}
        data-testid="sort"
      />,
    );
    fireEvent.pointerDown(screen.getByTestId('sort'), {
      button: 0,
      ctrlKey: false,
    });
    await userEvent.click(screen.getByTestId('sort'));
    await userEvent.click(screen.getByTestId('sort-option-wo'));
    expect(onValueChange).toHaveBeenCalledWith({
      key: 'wo',
      direction: 'desc',
    });
  });
});
