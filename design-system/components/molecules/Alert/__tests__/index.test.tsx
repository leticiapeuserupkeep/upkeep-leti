import React from 'react';
import { fireEvent, render as rtlRender, screen } from '@testing-library/react';
import { Theme } from '@radix-ui/themes';
import Alert from '../index';

const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: Theme });

describe('Alert', () => {
  it('shows the title and the text', () => {
    render(<Alert title="Saved">Your changes are in.</Alert>);
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.getByText('Your changes are in.')).toBeInTheDocument();
  });

  it('works without a title', () => {
    render(<Alert>Only text</Alert>);
    expect(screen.getByRole('status')).toHaveTextContent('Only text');
  });

  it.each(['info', 'success', 'warning'] as const)(
    'announces %s politely',
    (variant) => {
      render(<Alert variant={variant}>x</Alert>);
      expect(screen.getByRole('status')).toHaveAttribute(
        'data-variant',
        variant,
      );
    },
  );

  it('announces an error right away', () => {
    render(<Alert variant="error">Could not save</Alert>);
    expect(screen.getByRole('alert')).toHaveAttribute('data-variant', 'error');
  });

  it('defaults to info', () => {
    render(<Alert>x</Alert>);
    expect(screen.getByRole('status')).toHaveAttribute('data-variant', 'info');
  });

  it('has no close button unless dismissible with a handler', () => {
    render(<Alert dismissible>x</Alert>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('calls onDismiss from the close button', () => {
    const onDismiss = jest.fn();
    render(
      <Alert dismissible onDismiss={onDismiss} dismissLabel="Close alert">
        x
      </Alert>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close alert' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('forwards data-testid and extra props', () => {
    render(
      <Alert data-testid="alert-x" id="a1">
        x
      </Alert>,
    );
    expect(screen.getByTestId('alert-x')).toHaveAttribute('id', 'a1');
  });
});
