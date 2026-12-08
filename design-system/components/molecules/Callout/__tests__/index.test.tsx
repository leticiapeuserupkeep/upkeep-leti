import React from 'react';
import { fireEvent, render as rtlRender, screen } from '@testing-library/react';
import { Theme } from '@radix-ui/themes';
import Callout from '../index';

const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: Theme });

describe('Callout', () => {
  it('shows the message', () => {
    render(<Callout>Photos over 10 MB are resized.</Callout>);
    expect(
      screen.getByText('Photos over 10 MB are resized.'),
    ).toBeInTheDocument();
  });

  it('is base by default and announced politely', () => {
    render(<Callout>x</Callout>);
    expect(screen.getByRole('status')).toHaveAttribute('data-emphasis', 'base');
  });

  it.each(['neutral', 'success', 'caution'] as const)(
    'announces %s politely',
    (emphasis) => {
      render(<Callout emphasis={emphasis}>x</Callout>);
      expect(screen.getByRole('status')).toHaveAttribute(
        'data-emphasis',
        emphasis,
      );
    },
  );

  it('announces danger right away', () => {
    render(<Callout emphasis="danger">x</Callout>);
    expect(screen.getByRole('alert')).toHaveAttribute(
      'data-emphasis',
      'danger',
    );
  });

  it('uses a custom icon, or none with icon={null}', () => {
    const { rerender } = render(
      <Callout icon={<span data-testid="custom" />}>x</Callout>,
    );
    expect(screen.getByTestId('custom')).toBeInTheDocument();
    rerender(<Callout icon={null}>x</Callout>);
    expect(screen.queryByTestId('custom')).toBeNull();
    expect(screen.queryByTestId('IconCircleInfo')).toBeNull();
  });

  it('shows the close only with dismissible and onDismiss', () => {
    const onDismiss = jest.fn();
    const { rerender } = render(<Callout>x</Callout>);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(
      <Callout dismissible onDismiss={onDismiss}>
        x
      </Callout>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('forwards data-testid to the root and the close', () => {
    render(
      <Callout data-testid="c" dismissible onDismiss={() => {}}>
        x
      </Callout>,
    );
    expect(screen.getByTestId('c')).toBeInTheDocument();
    expect(screen.getByTestId('c-dismiss')).toBeInTheDocument();
  });
});
