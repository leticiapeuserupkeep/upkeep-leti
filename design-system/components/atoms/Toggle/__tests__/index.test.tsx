import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import { Toggle, Switch } from '../index';

describe('Toggle', () => {
  it('renders with accessible label', () => {
    render(
      <Toggle
        checked={false}
        aria-label="Auto-match by VIN"
        data-testid="test-toggle"
      />,
    );
    expect(
      screen.getByRole('switch', { name: 'Auto-match by VIN' }),
    ).toBeInTheDocument();
  });

  it.each(['small', 'base', 'large', 'sm', 'md', 'lg'] as const)(
    'renders with size="%s"',
    (size) => {
      render(<Toggle size={size} checked aria-label={`Toggle ${size}`} />);
      expect(
        screen.getByRole('switch', { name: `Toggle ${size}` }),
      ).toBeInTheDocument();
    },
  );

  it('toggles from its visible label', () => {
    const onCheckedChange = jest.fn();
    render(<Toggle label="Email me" onCheckedChange={onCheckedChange} />);
    fireEvent.click(screen.getByText('Email me'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('switch', { name: 'Email me' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('is accent blue when on and maps legacy sizes', () => {
    render(
      <Toggle aria-label="On" size="large" defaultChecked data-testid="t" />,
    );
    const track = screen.getByTestId('t');
    expect(track).toHaveStyleRule('width', '44px');
    expect(track).toHaveStyleRule(
      'background-color',
      'var(--color-surface-accent-strong-rest)',
      {
        modifier: "&[data-state='checked']",
      },
    );
  });

  it('exports Switch as the same component', () => {
    expect(Switch).toBe(Toggle);
  });
});
