import React from 'react';
import { fireEvent, render as rtlRender, screen } from '@testing-library/react';
import { Theme } from '@radix-ui/themes';
import Banner from '../index';

const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: Theme });

describe('Banner', () => {
  it('shows the title and the text', () => {
    render(<Banner title="Saved">Your changes are in.</Banner>);
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.getByText('Your changes are in.')).toBeInTheDocument();
  });

  it('is accent by default and announced politely', () => {
    render(<Banner>x</Banner>);
    expect(screen.getByRole('status')).toHaveAttribute('data-intent', 'accent');
  });

  it.each(['accentStrong', 'neutral', 'success', 'warning', 'onHold'] as const)(
    'announces %s politely',
    (intent) => {
      render(<Banner intent={intent}>x</Banner>);
      expect(screen.getByRole('status')).toHaveAttribute('data-intent', intent);
    },
  );

  it('announces errors right away', () => {
    render(<Banner intent="error">x</Banner>);
    expect(screen.getByRole('alert')).toHaveAttribute('data-intent', 'error');
  });

  it('runs the primary and secondary actions', () => {
    const onPrimary = jest.fn();
    const onSecondary = jest.fn();
    render(
      <Banner
        title="Parts running low"
        primaryAction={{ label: 'Reorder', onClick: onPrimary }}
        secondaryAction={{ label: 'Later', onClick: onSecondary }}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reorder' }));
    fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });

  it('shows the close only with dismissible and onDismiss', () => {
    const onDismiss = jest.fn();
    const { rerender } = render(<Banner>x</Banner>);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(
      <Banner dismissible onDismiss={onDismiss}>
        x
      </Banner>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('uses a custom icon in place of the intent icon', () => {
    render(<Banner icon={<span data-testid="custom" />}>x</Banner>);
    expect(screen.getByTestId('custom')).toBeInTheDocument();
  });

  it('forwards data-testid to the root and its buttons', () => {
    render(
      <Banner
        data-testid="b"
        primaryAction={{ label: 'Go' }}
        secondaryAction={{ label: 'Skip' }}
        dismissible
        onDismiss={() => {}}
      >
        x
      </Banner>,
    );
    ['b', 'b-primary', 'b-secondary', 'b-dismiss'].forEach((id) =>
      expect(screen.getByTestId(id)).toBeInTheDocument(),
    );
  });
});
