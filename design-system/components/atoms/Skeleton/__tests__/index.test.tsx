import React from 'react';
import { render, screen } from '@testing-library/react';
import { Skeleton } from '../index';

describe('Skeleton', () => {
  it('draws hidden placeholder lines while loading', () => {
    render(<Skeleton lines={3} data-testid="sk" />);
    const sk = screen.getByTestId('sk');
    expect(sk).toHaveAttribute('aria-hidden', 'true');
    expect(sk.children).toHaveLength(3);
  });

  it('renders its children when loading ends', () => {
    render(
      <Skeleton loading={false}>
        <p>Rooftop unit 3</p>
      </Skeleton>,
    );
    expect(screen.getByText('Rooftop unit 3')).toBeInTheDocument();
  });

  it('draws a circle', () => {
    render(<Skeleton shape="circle" width={40} height={40} data-testid="c" />);
    expect(screen.getByTestId('c')).toHaveStyle({
      width: '40px',
      height: '40px',
    });
  });
});
