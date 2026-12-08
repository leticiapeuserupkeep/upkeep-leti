import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { EmptyState } from '../index';

describe('EmptyState', () => {
  it('shows title, description and runs its actions', () => {
    const create = jest.fn();
    const importFn = jest.fn();
    render(
      <EmptyState
        title="Add your first meter"
        description="Meters track usage."
        primaryAction={{ label: 'Create meter', onClick: create }}
        secondaryAction={{ label: 'Import', onClick: importFn }}
        textAction={{ label: 'Learn more', onClick: importFn }}
      />,
    );
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Create meter',
      'Import',
      'Learn more',
    ]);
    expect(
      screen.getByRole('region', { name: 'Add your first meter' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Add your first meter' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Meters track usage.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Create meter' }));
    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    expect(create).toHaveBeenCalled();
    expect(importFn).toHaveBeenCalled();
  });

  it('marks no-results and renders without actions', () => {
    render(<EmptyState kind="no-results" title="No results" data-testid="e" />);
    expect(screen.getByTestId('e')).toHaveAttribute('data-kind', 'no-results');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows help links in the footer', () => {
    render(
      <EmptyState title="Meters" footer={<a href="/help">Learn more</a>} />,
    );
    expect(
      screen.getByRole('link', { name: 'Learn more' }),
    ).toBeInTheDocument();
  });
});
