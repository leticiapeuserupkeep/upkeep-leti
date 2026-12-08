import React from 'react';
import { render as rtlRender, screen } from '@testing-library/react';
import { Theme } from '@radix-ui/themes';
import { StatusBadge } from '../index';

// DS components render inside the app's Radix Theme (tooltips need its provider).
const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: Theme });

describe('StatusBadge', () => {
  it.each([
    ['open', 'subtle'],
    ['requested', 'subtle'],
    ['inProgress', 'icon-in-progress'],
    ['onHold', 'on-hold-strong-rest'],
    ['complete', 'success-strong-rest'],
  ] as const)(
    'shows work order status %s as a %s 20px icon + label',
    (value, color) => {
      render(
        <StatusBadge kind="workOrder" value={value} label="Status text" />,
      );
      const icon = screen.getByTestId('status-icon');
      expect(icon).toHaveStyle({
        color: color.endsWith('rest')
          ? `var(--color-surface-${color})`
          : `var(--color-icon-${color})`,
        width: '20px',
        height: '20px',
      });
      expect(screen.getByText('Status text')).toBeInTheDocument();
    },
  );

  it('is not a Badge', () => {
    const { container } = render(
      <StatusBadge kind="workOrder" value="open" label="Open" />,
    );
    expect(
      container.querySelector('[data-intent], [class*="Badge"]'),
    ).toBeNull();
  });

  it('falls back to the neutral open icon for a custom status', () => {
    render(
      <StatusBadge
        kind="workOrder"
        value="Waiting on vendor"
        label="Waiting on vendor"
      />,
    );
    expect(screen.getByTestId('status-icon')).toHaveStyle({
      color: 'var(--color-icon-subtle)',
    });
  });

  it.each([
    ['approved', 'success-strong-rest'],
    ['declined', 'error-strong-rest'],
  ] as const)('shows request status %s', (value, color) => {
    render(<StatusBadge kind="request" value={value} label="x" />);
    expect(screen.getByTestId('status-icon')).toHaveStyle({
      color: color.endsWith('rest')
        ? `var(--color-surface-${color})`
        : `var(--color-icon-${color})`,
    });
  });

  it.each([
    ['NONE', 'none'],
    ['LOW', 'low'],
    ['medium', 'medium'],
    ['HIGH', 'high'],
  ] as const)('shows priority %s as a 20px flag', (value, key) => {
    render(
      <StatusBadge
        kind="priority"
        value={value}
        label={value}
        data-testid="p"
      />,
    );
    expect(screen.getByTestId('p')).toHaveAttribute('data-priority', key);
    expect(screen.getByTestId('priority-flag-icon')).toHaveStyle({
      width: '20px',
      height: '20px',
    });
  });

  it('hides the icon when hideIcon is set', () => {
    render(<StatusBadge kind="workOrder" value="open" label="Open" hideIcon />);
    expect(screen.queryByTestId('status-icon')).not.toBeInTheDocument();
  });
});
