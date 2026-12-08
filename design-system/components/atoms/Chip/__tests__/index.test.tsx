import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Chip from '../index';

describe('Chip', () => {
  it('renders the label as plain content', () => {
    render(<Chip data-testid="chip">Plumbing</Chip>);
    expect(screen.getByTestId('chip')).toHaveTextContent('Plumbing');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('toggles as a button with aria-pressed', async () => {
    const onClick = jest.fn();
    const { rerender } = render(<Chip onClick={onClick}>HVAC</Chip>);
    const button = screen.getByRole('button', { name: 'HVAC' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <Chip onClick={onClick} selected>
        HVAC
      </Chip>,
    );
    expect(screen.getByRole('button', { name: 'HVAC' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('calls onRemove from the × button', async () => {
    const onRemove = jest.fn();
    render(
      <Chip onRemove={onRemove} removeLabel="Remove Plumbing">
        Plumbing
      </Chip>,
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Remove Plumbing' }),
    );
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('does not act when disabled', async () => {
    const onClick = jest.fn();
    const onRemove = jest.fn();
    render(
      <Chip onClick={onClick} onRemove={onRemove} removeLabel="Remove" disabled>
        Electrical
      </Chip>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Electrical' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onClick).not.toHaveBeenCalled();
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('renders a trailing icon, replaced by the × when removable', () => {
    const { rerender } = render(
      <Chip trailingIcon={<svg data-testid="end" />}>Locked</Chip>,
    );
    expect(screen.getByTestId('end')).toBeInTheDocument();
    rerender(
      <Chip
        trailingIcon={<svg data-testid="end" />}
        onRemove={() => {}}
        removeLabel="Remove"
      >
        Locked
      </Chip>,
    );
    expect(screen.queryByTestId('end')).not.toBeInTheDocument();
  });

  it.each(['xs', 'sm', 'md', 'lg', 'xl'] as const)(
    'accepts size %s',
    (size) => {
      render(<Chip size={size}>Tag</Chip>);
      expect(screen.getByText('Tag')).toBeInTheDocument();
    },
  );

  it('renders a leading icon hidden from screen readers', () => {
    render(<Chip leadingIcon={<svg data-testid="dot" />}>Ana</Chip>);
    expect(screen.getByTestId('dot').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});
