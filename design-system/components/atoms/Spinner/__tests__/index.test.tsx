import React from 'react';
import { render, screen } from '@testing-library/react';
import { Spinner } from '../index';
import { Button } from '../../Button';

describe('Spinner', () => {
  it('is a named status when it has a label', () => {
    render(<Spinner label="Loading work orders" />);
    expect(
      screen.getByRole('status', { name: 'Loading work orders' }),
    ).toBeInTheDocument();
  });

  it('is decorative without a label', () => {
    render(<Spinner data-testid="s" />);
    expect(screen.getByTestId('s')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows in a loading Button, which stays named and busy', () => {
    render(<Button loading>Saving</Button>);
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
