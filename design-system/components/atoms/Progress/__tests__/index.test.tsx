import React from 'react';
import { render, screen } from '@testing-library/react';
import { Progress } from '../index';

describe('Progress', () => {
  it('is a progress bar with its value', () => {
    render(<Progress value={40} aria-label="Upload" />);
    const bar = screen.getByRole('progressbar', { name: 'Upload' });
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('data-state', 'loading');
  });

  it('is named by its label', () => {
    render(<Progress value={10} label="Uploading photos" />);
    expect(
      screen.getByRole('progressbar', { name: 'Uploading photos' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Uploading photos')).toBeInTheDocument();
  });

  it('clamps the value between 0 and 100', () => {
    const { rerender } = render(<Progress value={150} aria-label="p" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
    rerender(<Progress value={-20} aria-label="p" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
  });

  it('is indeterminate without a value', () => {
    render(<Progress aria-label="Importing" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).toHaveAttribute('data-state', 'indeterminate');
  });

  it('shows the percentage only when asked and determinate', () => {
    const { rerender } = render(
      <Progress value={42.4} label="Sync" showValue data-testid="p" />,
    );
    expect(screen.getByTestId('p-value')).toHaveTextContent('42%');
    rerender(<Progress label="Sync" showValue data-testid="p" />);
    expect(screen.queryByTestId('p-value')).not.toBeInTheDocument();
    rerender(<Progress value={42} label="Sync" data-testid="p" />);
    expect(screen.queryByTestId('p-value')).not.toBeInTheDocument();
  });

  it('moves the fill with transform, not width', () => {
    const { container } = render(<Progress value={25} aria-label="p" />);
    const fill = container.querySelector('[data-state="loading"] > div');
    expect(fill).toHaveStyle({ transform: 'translateX(-75%)' });
  });

  it('forwards data-testid and extra props', () => {
    render(<Progress value={5} aria-label="p" data-testid="bar" id="x" />);
    expect(screen.getByTestId('bar')).toHaveAttribute('id', 'x');
  });
});
