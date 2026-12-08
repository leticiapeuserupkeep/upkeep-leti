import React from 'react';
import { fireEvent, render as rtlRender, screen } from '@testing-library/react';
import { Theme } from '@radix-ui/themes';
import { FilterBar, FilterChip } from '../index';

// DS components render inside the app's Radix Theme (tooltips need its provider).
const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: Theme });

describe('FilterChip', () => {
  it('is at rest with just the label when nothing is chosen', () => {
    render(<FilterChip label="Status" data-testid="c" />);
    const chip = screen.getByTestId('c');
    expect(chip).toHaveTextContent('Status');
    expect(chip).not.toHaveAttribute('data-active');
    expect(screen.queryByTestId('button-badge')).not.toBeInTheDocument();
  });

  it('keeps its name and shows only a count badge when active', () => {
    render(
      <FilterChip
        label="Status"
        value={['Open', 'In progress', 'On hold']}
        data-testid="c"
      />,
    );
    const chip = screen.getByTestId('c');
    expect(chip).toHaveAttribute('data-active', 'true');
    expect(chip).toHaveTextContent('Status3');
    expect(screen.getByTestId('button-badge')).toHaveTextContent('3');
  });

  it('shows a count of 1 for one value', () => {
    render(<FilterChip label="Priority" value="High" data-testid="c" />);
    expect(screen.getByTestId('c')).toHaveTextContent('Priority1');
  });

  it('is a button that passes clicks and refs on (works as a menu trigger)', () => {
    const onClick = jest.fn();
    const ref = React.createRef<HTMLButtonElement>();
    render(<FilterChip ref={ref} label="Location" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: /Location/ }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });
});

describe('FilterBar', () => {
  it('opens all filters and shows how many are applied', () => {
    const onClick = jest.fn();
    render(
      <FilterBar data-testid="fb" allFilters={{ count: 2, onClick }}>
        <FilterChip label="Status" />
      </FilterBar>,
    );
    const button = screen.getByTestId('fb-all-filters');
    expect(button).toHaveTextContent('Filters');
    expect(button).toHaveTextContent('2');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalled();
  });

  it('hides the count at zero', () => {
    render(
      <FilterBar
        data-testid="fb"
        allFilters={{ count: 0, onClick: jest.fn() }}
      />,
    );
    expect(screen.getByTestId('fb-all-filters')).toHaveTextContent(/^Filters$/);
  });

  it('shows Reset only when asked, and runs onReset', () => {
    const onReset = jest.fn();
    const { rerender } = render(
      <FilterBar data-testid="fb" onReset={onReset}>
        <FilterChip label="Status" />
      </FilterBar>,
    );
    expect(screen.queryByTestId('fb-reset')).not.toBeInTheDocument();
    rerender(
      <FilterBar data-testid="fb" showReset onReset={onReset}>
        <FilterChip label="Status" />
      </FilterBar>,
    );
    fireEvent.click(screen.getByTestId('fb-reset'));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('renders the chips and the right-hand actions', () => {
    render(
      <FilterBar actions={<button type="button">Save view</button>}>
        <FilterChip label="Status" />
        <FilterChip label="Priority" />
      </FilterBar>,
    );
    expect(screen.getByRole('button', { name: /Status/ })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Priority/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Save view' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Filters' })).toBeInTheDocument();
  });
});
