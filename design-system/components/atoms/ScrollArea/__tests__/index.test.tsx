import React from 'react';
import { render, screen } from '@testing-library/react';
import { ScrollArea } from '../index';

beforeAll(() => {
  // jsdom has no ResizeObserver; Radix uses it to size the thumb.
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe('ScrollArea', () => {
  it('renders its content', () => {
    render(
      <ScrollArea maxHeight={100}>
        <p>Inside</p>
      </ScrollArea>,
    );
    expect(screen.getByText('Inside')).toBeInTheDocument();
  });

  it('applies the max height', () => {
    render(
      <ScrollArea maxHeight={120} data-testid="s">
        <p>x</p>
      </ScrollArea>,
    );
    expect(screen.getByTestId('s')).toHaveStyle({ maxHeight: '120px' });
  });

  it('forwards the ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <ScrollArea ref={ref}>
        <p>x</p>
      </ScrollArea>,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('renders a vertical bar when it is always visible', () => {
    const { container } = render(
      <ScrollArea barVisibility="always" data-testid="s">
        <p>x</p>
      </ScrollArea>,
    );
    expect(
      container.querySelector('[data-orientation="vertical"]'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-orientation="horizontal"]'),
    ).toBeNull();
  });

  it('renders both bars for orientation both', () => {
    const { container } = render(
      <ScrollArea orientation="both" barVisibility="always">
        <p>x</p>
      </ScrollArea>,
    );
    expect(
      container.querySelector('[data-orientation="horizontal"]'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-orientation="vertical"]'),
    ).toBeInTheDocument();
  });
});
