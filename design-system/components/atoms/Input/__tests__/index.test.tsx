import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import { Input } from '../index';
import { INPUT_SIZES, SIZE_CONFIG } from '../constants';

const rootOf = (input: HTMLElement) => input.parentElement as HTMLElement;

describe('Input', () => {
  it('renders a text input that forwards native props', () => {
    render(<Input placeholder="Search" name="q" data-testid="search-input" />);
    const input = screen.getByTestId('search-input');
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('placeholder', 'Search');
    expect(input).toHaveAttribute('name', 'q');
  });

  it('forwards a ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('calls a function ref too', () => {
    const ref = jest.fn();
    render(<Input ref={ref} />);
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLInputElement));
  });

  it('defaults to md (32px) on the shared control scale', () => {
    render(<Input data-testid="i" />);
    expect(rootOf(screen.getByTestId('i'))).toHaveStyleRule(
      'height',
      'var(--control-height-md)',
    );
  });

  it.each(INPUT_SIZES)('applies the %s height', (size) => {
    render(<Input size={size} data-testid="i" />);
    expect(rootOf(screen.getByTestId('i'))).toHaveStyleRule(
      'height',
      SIZE_CONFIG[size].height,
    );
  });

  it('marks the error state with aria-invalid and data-invalid', () => {
    render(<Input invalid data-testid="i" />);
    const input = screen.getByTestId('i');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(rootOf(input)).toHaveAttribute('data-invalid');
  });

  it('has no aria-invalid when valid', () => {
    render(<Input data-testid="i" />);
    expect(screen.getByTestId('i')).not.toHaveAttribute('aria-invalid');
  });

  it('flags disabled and read-only on the wrapper for styling', () => {
    const { rerender } = render(<Input disabled data-testid="i" />);
    expect(screen.getByTestId('i')).toBeDisabled();
    expect(rootOf(screen.getByTestId('i'))).toHaveAttribute('data-disabled');

    rerender(<Input readOnly data-testid="i" />);
    expect(screen.getByTestId('i')).toHaveAttribute('readonly');
    expect(rootOf(screen.getByTestId('i'))).toHaveAttribute('data-readonly');
  });

  it('renders a decorative leading icon', () => {
    render(<Input leadingIcon={<svg data-testid="lead" />} />);
    expect(screen.getByTestId('lead').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('renders the trailing slot and leaves its clicks alone', () => {
    const onClick = jest.fn();
    render(
      <Input
        data-testid="i"
        trailing={
          <button type="button" onClick={onClick}>
            Clear
          </button>
        }
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('focuses the input when the padding is pressed', () => {
    render(<Input data-testid="i" />);
    const input = screen.getByTestId('i');
    fireEvent.mouseDown(rootOf(input));
    expect(input).toHaveFocus();
  });

  it('does not focus a disabled input', () => {
    render(<Input disabled data-testid="i" />);
    const input = screen.getByTestId('i');
    fireEvent.mouseDown(rootOf(input));
    expect(input).not.toHaveFocus();
  });

  it('puts className and style on the wrapper, not the input', () => {
    render(
      <Input className="wide" style={{ maxWidth: 200 }} data-testid="i" />,
    );
    const root = rootOf(screen.getByTestId('i'));
    expect(root).toHaveClass('wide');
    expect(root).toHaveStyle({ maxWidth: '200px' });
  });

  it('truncates its text with an ellipsis', () => {
    render(<Input data-testid="i" />);
    expect(screen.getByTestId('i')).toHaveStyleRule(
      'text-overflow',
      'ellipsis',
    );
  });
});
