import React from 'react';
import { render, screen } from '@testing-library/react';
import { Divider } from '../index';

describe('Divider', () => {
  it('is a horizontal separator by default', () => {
    render(<Divider data-testid="d" />);
    const d = screen.getByRole('separator');
    expect(d).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('can be vertical', () => {
    render(<Divider orientation="vertical" />);
    expect(screen.getByRole('separator')).toHaveAttribute(
      'aria-orientation',
      'vertical',
    );
  });

  it('is skipped by screen readers when decorative', () => {
    render(<Divider decorative data-testid="d" />);
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(screen.getByTestId('d')).toHaveAttribute('role', 'none');
  });

  it('shows the label and is named by it', () => {
    render(<Divider label="or" />);
    expect(screen.getByRole('separator', { name: 'or' })).toBeInTheDocument();
    expect(screen.getByText('or')).toBeInTheDocument();
  });

  it('keeps the label centered by default and puts it at the start or end', () => {
    const { rerender, container } = render(<Divider label="Today" />);
    const rules = () => {
      const kids = Array.from((container.firstChild as HTMLElement).children);
      return [kids[0], kids[2]].map((c) => getComputedStyle(c).flexGrow);
    };
    expect(rules()).toEqual(['1', '1']);
    rerender(<Divider label="Today" labelAlign="start" />);
    expect(rules()).toEqual(['0', '1']);
    rerender(<Divider label="Today" labelAlign="end" />);
    expect(rules()).toEqual(['1', '0']);
  });

  it('forwards data-testid and extra props', () => {
    render(<Divider data-testid="d" id="x" />);
    expect(screen.getByTestId('d')).toHaveAttribute('id', 'x');
  });
});
