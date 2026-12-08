import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Slider } from '../index';

beforeAll(() => {
  // jsdom has no ResizeObserver, which Radix Slider uses to measure its thumbs.
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe('Slider', () => {
  it('is a single slider with its value', () => {
    render(<Slider aria-label="Budget" defaultValue={[40]} />);
    const thumb = screen.getByRole('slider', { name: 'Budget' });
    expect(thumb).toHaveAttribute('aria-valuenow', '40');
    expect(thumb).toHaveAttribute('aria-valuemin', '0');
    expect(thumb).toHaveAttribute('aria-valuemax', '100');
  });

  it('renders two named thumbs for a range', () => {
    render(<Slider aria-label="Price" defaultValue={[20, 80]} />);
    expect(
      screen.getByRole('slider', { name: 'Price minimum' }),
    ).toHaveAttribute('aria-valuenow', '20');
    expect(
      screen.getByRole('slider', { name: 'Price maximum' }),
    ).toHaveAttribute('aria-valuenow', '80');
  });

  it('moves with the arrow keys and reports the change', () => {
    const onValueChange = jest.fn();
    render(
      <Slider
        aria-label="Budget"
        defaultValue={[40]}
        step={5}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenCalledWith([45]);
  });

  it('is controlled by value', () => {
    const { rerender } = render(<Slider aria-label="Budget" value={[10]} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '10');
    rerender(<Slider aria-label="Budget" value={[70]} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '70');
  });

  it('supports the vertical orientation', () => {
    render(
      <Slider
        aria-label="Volume"
        orientation="vertical"
        defaultValue={[30]}
        data-testid="vol"
      />,
    );
    expect(screen.getByTestId('vol')).toHaveAttribute(
      'data-orientation',
      'vertical',
    );
    expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-orientation',
      'vertical',
    );
  });

  it('does not move when disabled', () => {
    const onValueChange = jest.fn();
    render(
      <Slider
        aria-label="Budget"
        defaultValue={[40]}
        disabled
        onValueChange={onValueChange}
      />,
    );
    const thumb = screen.getByRole('slider');
    expect(thumb).toHaveAttribute('data-disabled');
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('forwards data-testid to the root and thumbs', () => {
    render(<Slider aria-label="Budget" defaultValue={[40]} data-testid="s" />);
    expect(screen.getByTestId('s')).toBeInTheDocument();
    expect(screen.getByTestId('s-thumb-0')).toBeInTheDocument();
  });
});
