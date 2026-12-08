import React from 'react';
import { render, screen } from '@testing-library/react';
import { ListToolbar } from '../index';

describe('ListToolbar', () => {
  it('shows the results count and the controls', () => {
    render(
      <ListToolbar data-testid="lt" resultsLabel="142 results">
        <button type="button">Sort</button>
      </ListToolbar>,
    );
    expect(screen.getByTestId('lt-results')).toHaveTextContent('142 results');
    expect(screen.getByRole('button', { name: 'Sort' })).toBeInTheDocument();
  });

  it('is a named group', () => {
    render(<ListToolbar aria-label="Work orders" resultsLabel="3 results" />);
    expect(
      screen.getByRole('group', { name: 'Work orders' }),
    ).toBeInTheDocument();
  });

  it('puts the search in its own flexible slot', () => {
    render(<ListToolbar search={<input aria-label="Search" />} />);
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
  });

  it('renders with only controls', () => {
    render(
      <ListToolbar>
        <button type="button">Columns</button>
      </ListToolbar>,
    );
    expect(screen.getByRole('button', { name: 'Columns' })).toBeInTheDocument();
  });
});
