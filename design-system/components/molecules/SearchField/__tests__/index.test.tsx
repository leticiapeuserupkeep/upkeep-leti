import React, { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import SearchField from '../index';

const base = {
  'aria-label': 'Search work orders',
  clearLabel: 'Clear search',
  'data-testid': 'wo-search',
};

const Controlled = ({
  onValueChange,
}: {
  onValueChange?: (v: string) => void;
}) => {
  const [value, setValue] = useState('pump');
  return (
    <SearchField
      {...base}
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onValueChange?.(v);
      }}
    />
  );
};

describe('SearchField', () => {
  afterEach(() => jest.useRealTimers());

  it('renders a labelled search input', () => {
    render(<SearchField {...base} placeholder="Search" />);
    const input = screen.getByRole('searchbox', { name: 'Search work orders' });
    expect(input).toHaveAttribute('type', 'search');
    expect(input).toHaveAttribute('placeholder', 'Search');
  });

  it('forwards a ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<SearchField {...base} ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('shows the clear button only when there is text', () => {
    render(<SearchField {...base} />);
    expect(screen.queryByTestId('wo-search-clear')).toBeNull();
    fireEvent.change(screen.getByTestId('wo-search'), {
      target: { value: 'pump' },
    });
    expect(
      screen.getByRole('button', { name: 'Clear search' }),
    ).toBeInTheDocument();
  });

  it('clears, notifies and keeps focus in the input', () => {
    const onValueChange = jest.fn();
    const onClear = jest.fn();
    render(
      <SearchField
        {...base}
        defaultValue="pump"
        onValueChange={onValueChange}
        onClear={onClear}
      />,
    );
    fireEvent.click(screen.getByTestId('wo-search-clear'));
    const input = screen.getByTestId('wo-search');
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onValueChange).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('wo-search-clear')).toBeNull();
  });

  it('clears on Escape without letting the key reach a parent', () => {
    const parentKeyDown = jest.fn();
    render(
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div onKeyDown={parentKeyDown}>
        <SearchField {...base} defaultValue="pump" />
      </div>,
    );
    fireEvent.keyDown(screen.getByTestId('wo-search'), { key: 'Escape' });
    expect(screen.getByTestId('wo-search')).toHaveValue('');
    expect(parentKeyDown).not.toHaveBeenCalled();
  });

  it('lets Escape through when the field is already empty', () => {
    const parentKeyDown = jest.fn();
    render(
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div onKeyDown={parentKeyDown}>
        <SearchField {...base} />
      </div>,
    );
    fireEvent.keyDown(screen.getByTestId('wo-search'), { key: 'Escape' });
    expect(parentKeyDown).toHaveBeenCalledTimes(1);
  });

  it('works controlled', () => {
    const onValueChange = jest.fn();
    render(<Controlled onValueChange={onValueChange} />);
    const input = screen.getByTestId('wo-search');
    expect(input).toHaveValue('pump');
    fireEvent.change(input, { target: { value: 'pumps' } });
    expect(onValueChange).toHaveBeenLastCalledWith('pumps');
    expect(input).toHaveValue('pumps');
    fireEvent.click(screen.getByTestId('wo-search-clear'));
    expect(input).toHaveValue('');
  });

  it('debounces onValueChange while typing', () => {
    jest.useFakeTimers();
    const onValueChange = jest.fn();
    render(
      <SearchField {...base} debounceMs={300} onValueChange={onValueChange} />,
    );
    const input = screen.getByTestId('wo-search');
    fireEvent.change(input, { target: { value: 'p' } });
    fireEvent.change(input, { target: { value: 'pu' } });
    expect(onValueChange).not.toHaveBeenCalled();
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('pu');
  });

  it('clearing cancels a pending debounced value', () => {
    jest.useFakeTimers();
    const onValueChange = jest.fn();
    render(
      <SearchField {...base} debounceMs={300} onValueChange={onValueChange} />,
    );
    fireEvent.change(screen.getByTestId('wo-search'), {
      target: { value: 'pu' },
    });
    fireEvent.click(screen.getByTestId('wo-search-clear'));
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('');
  });

  it('hides the clear button when disabled or read-only', () => {
    const { rerender } = render(
      <SearchField {...base} defaultValue="pump" disabled />,
    );
    expect(screen.queryByTestId('wo-search-clear')).toBeNull();
    rerender(<SearchField {...base} defaultValue="pump" readOnly />);
    expect(screen.queryByTestId('wo-search-clear')).toBeNull();
  });

  it('passes size to the field and sizes the clear button one step down', () => {
    render(<SearchField {...base} size="lg" defaultValue="pump" />);
    expect(screen.getByTestId('wo-search').parentElement).toHaveStyleRule(
      'height',
      'var(--control-height-lg)',
    );
    expect(screen.getByTestId('wo-search-clear')).toHaveStyleRule(
      'height',
      'var(--control-height-md)',
    );
  });

  it('calls the native onChange too', () => {
    const onChange = jest.fn();
    render(<SearchField {...base} onChange={onChange} />);
    fireEvent.change(screen.getByTestId('wo-search'), {
      target: { value: 'x' },
    });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
