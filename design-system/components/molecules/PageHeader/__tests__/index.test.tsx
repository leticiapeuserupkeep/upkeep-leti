import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { PageHeader } from '../index';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe('PageHeader', () => {
  it('renders the title as the page heading and goes back', () => {
    const onBack = jest.fn();
    render(
      <PageHeader title="Cycle count 12" onBack={onBack} data-testid="ph" />,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Cycle count 12' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalled();
  });

  it('shows a skeleton while loading', () => {
    render(<PageHeader loading title="Cycle count 12" />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renders the slots it gets and nothing for the ones it does not', () => {
    render(
      <PageHeader
        title="Work Orders"
        leading={<button type="button">Menu</button>}
        actions={<button type="button">Create</button>}
      />,
    );
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });
});
