import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ColumnsMenu } from '../index';
import type { ColumnsMenuItem } from '../types';

const COLUMNS: ColumnsMenuItem[] = [
  { key: 'wo', label: 'WO #', visible: true, locked: true },
  { key: 'title', label: 'Title', visible: true },
  { key: 'due', label: 'Due date', visible: false },
];

const Demo = ({ onChange }: { onChange?: (v: ColumnsMenuItem[]) => void }) => {
  const [v, setV] = useState(COLUMNS);
  return (
    <ColumnsMenu
      value={v}
      onValueChange={(next) => {
        setV(next);
        onChange?.(next);
      }}
      data-testid="cols"
    />
  );
};

const open = () => userEvent.click(screen.getByTestId('cols'));

describe('ColumnsMenu', () => {
  it('opens a panel with every column', async () => {
    render(<Demo />);
    expect(screen.getByTestId('cols')).toHaveTextContent('Columns');
    await open();
    expect(screen.getByText('WO #')).toBeInTheDocument();
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Due date')).toBeInTheDocument();
  });

  it('shows and hides a column', async () => {
    const onChange = jest.fn();
    render(<Demo onChange={onChange} />);
    await open();
    await userEvent.click(screen.getByRole('option', { name: /Due date/ }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ key: 'due', visible: true }),
      ]),
    );
    await userEvent.click(screen.getByRole('option', { name: /Title/ }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ key: 'title', visible: false }),
      ]),
    );
  });

  it('keeps a locked column ticked and unclickable', async () => {
    const onChange = jest.fn();
    render(<Demo onChange={onChange} />);
    await open();
    const wo = screen.getByRole('option', { name: /WO #/ });
    expect(wo).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(wo);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('has no search box or counter and a grip per column', async () => {
    render(<Demo />);
    await open();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Move / })).toHaveLength(3);
  });
});
