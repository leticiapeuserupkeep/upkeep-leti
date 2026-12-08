import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import PasswordField from '../index';

jest.mock('@central-icons-react/round-outlined-radius-2-stroke-1.5', () => ({
  IconEyeOpen: (props: Record<string, unknown>) => (
    <svg data-testid="icon-eye-open" {...props} />
  ),
  IconEyeClosed: (props: Record<string, unknown>) => (
    <svg data-testid="icon-eye-closed" {...props} />
  ),
}));

const labels = {
  showPasswordLabel: 'Show password',
  hidePasswordLabel: 'Hide password',
};

describe('PasswordField', () => {
  it('defaults to a hidden password input', () => {
    render(
      <PasswordField
        label="Password"
        data-testid="password-input"
        {...labels}
      />,
    );
    expect(screen.getByTestId('password-input')).toHaveAttribute(
      'type',
      'password',
    );
  });

  it('toggles visibility when the eye button is clicked', () => {
    render(
      <PasswordField
        label="Password"
        data-testid="password-input"
        {...labels}
      />,
    );

    const toggle = screen.getByTestId('password-input-visibility-toggle');
    fireEvent.click(toggle);
    expect(screen.getByTestId('password-input')).toHaveAttribute(
      'type',
      'text',
    );
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(toggle);
    expect(screen.getByTestId('password-input')).toHaveAttribute(
      'type',
      'password',
    );
  });

  it('renders a required asterisk', () => {
    render(
      <PasswordField
        label="Password"
        required
        data-testid="password-input"
        {...labels}
      />,
    );
    expect(screen.getByTestId('password-input-required')).toHaveTextContent(
      '*',
    );
  });

  it('forwards a ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<PasswordField ref={ref} label="Password" {...labels} />);
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });

  it('wires label htmlFor and aria-describedby when error is shown', () => {
    render(
      <PasswordField
        label="Password"
        id="signup-password"
        error="Too weak"
        data-testid="password-input"
        {...labels}
      />,
    );
    const input = screen.getByTestId('password-input');
    expect(screen.getByText('Password').closest('label')).toHaveAttribute(
      'for',
      'signup-password',
    );
    expect(input).toHaveAttribute(
      'aria-describedby',
      'signup-password-message',
    );
    expect(screen.getByText('Too weak')).toHaveAttribute(
      'id',
      'signup-password-message',
    );
  });

  it('keeps focus in the input when the toggle is pressed', () => {
    render(
      <PasswordField
        label="Password"
        data-testid="password-input"
        {...labels}
      />,
    );
    const toggle = screen.getByTestId('password-input-visibility-toggle');
    const event = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    toggle.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('disables the toggle when the field is disabled', () => {
    render(
      <PasswordField
        label="Password"
        disabled
        data-testid="password-input"
        {...labels}
      />,
    );
    expect(
      screen.getByTestId('password-input-visibility-toggle'),
    ).toBeDisabled();
  });

  it('sizes the toggle one step below the field', () => {
    render(
      <PasswordField
        label="Password"
        size="lg"
        data-testid="password-input"
        {...labels}
      />,
    );
    expect(screen.getByTestId('password-input').parentElement).toHaveStyleRule(
      'height',
      'var(--control-height-lg)',
    );
    expect(
      screen.getByTestId('password-input-visibility-toggle'),
    ).toHaveStyleRule('height', 'var(--control-height-md)');
  });
});
