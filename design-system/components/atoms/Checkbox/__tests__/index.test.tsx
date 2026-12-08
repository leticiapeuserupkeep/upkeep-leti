import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import { Checkbox } from '../index';

describe('Checkbox', () => {
  it('toggles from the box and from its label', () => {
    const onCheckedChange = jest.fn();
    render(
      <Checkbox
        label="Send me a copy"
        onCheckedChange={onCheckedChange}
        data-testid="copy"
      />,
    );
    const box = screen.getByRole('checkbox', { name: 'Send me a copy' });
    expect(box).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(box);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(box).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByText('Send me a copy'));
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it('shows the indeterminate state', () => {
    render(<Checkbox aria-label="All" checked="indeterminate" />);
    expect(screen.getByRole('checkbox', { name: 'All' })).toHaveAttribute(
      'aria-checked',
      'mixed',
    );
  });

  it('links the description and marks invalid', () => {
    render(
      <Checkbox label="Terms" description="Required to continue" invalid />,
    );
    const box = screen.getByRole('checkbox', { name: 'Terms' });
    expect(box).toHaveAccessibleDescription('Required to continue');
    expect(box).toHaveAttribute('aria-invalid', 'true');
  });

  it('does not toggle when disabled', () => {
    const onCheckedChange = jest.fn();
    render(<Checkbox label="Off" disabled onCheckedChange={onCheckedChange} />);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('uses accent blue when checked', () => {
    render(<Checkbox aria-label="On" defaultChecked data-testid="box" />);
    expect(screen.getByTestId('box')).toHaveStyleRule(
      'background-color',
      'var(--color-surface-accent-strong-rest)',
      { modifier: "&[data-state='checked']" },
    );
  });

  it('puts the label on the left', () => {
    render(<Checkbox label="Left" labelPosition="left" data-testid="l" />);
    expect(screen.getByTestId('l-row')).toHaveStyleRule(
      'flex-direction',
      'row-reverse',
    );
  });
});
