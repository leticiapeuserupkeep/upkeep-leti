import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import 'jest-styled-components';
import FormField from '../index';

describe('FormField', () => {
  it('renders a label', () => {
    render(<FormField label="Email" />);
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Email').tagName).toBe('LABEL');
  });

  it('associates the label with the input when id is omitted', () => {
    render(<FormField label="Email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('renders the label in regular weight (Body 2) at md', () => {
    render(<FormField label="Password" />);
    expect(screen.getByText('Password')).toHaveStyle({
      'font-size': 'var(--text-font-size-sm)',
      'font-weight': 'var(--font-weight-regular)',
    });
  });

  it('renders a text input', () => {
    render(<FormField label="Email" data-testid="email-input" />);
    expect(screen.getByTestId('email-input')).toBeInTheDocument();
  });

  it('renders hint text when provided', () => {
    render(<FormField label="Password" hint="At least 8 characters" />);
    const hint = screen.getByText('At least 8 characters');
    expect(hint).toBeInTheDocument();
    expect(hint).toHaveStyle({ color: 'var(--color-text-subtle)' });
  });

  it('renders error text when provided', () => {
    render(<FormField label="Email" error="Email is required" />);
    const error = screen.getByText('Email is required');
    expect(error).toBeInTheDocument();
    expect(error).toHaveStyle({ color: 'var(--color-text-error)' });
  });

  it('shows error instead of hint when both are provided', () => {
    render(
      <FormField
        label="Password"
        hint="At least 8 characters"
        error="Too short"
      />,
    );
    expect(screen.getByText('Too short')).toBeInTheDocument();
    expect(screen.queryByText('At least 8 characters')).toBeNull();
  });

  it('shows neither hint nor error when both are absent', () => {
    const { container } = render(<FormField label="Name" />);
    const texts = container.querySelectorAll('span');
    const bodyTexts = Array.from(texts).filter(
      (el) => el.textContent !== 'Name',
    );
    expect(bodyTexts).toHaveLength(0);
  });

  it('forwards data-testid to the input', () => {
    render(<FormField label="Email" data-testid="my-input" />);
    expect(screen.getByTestId('my-input')).toBeInTheDocument();
  });

  it('forwards a ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<FormField ref={ref} label="Ref test" />);
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });

  it('renders a red asterisk when required is true', () => {
    render(<FormField label="Email" required data-testid="email-input" />);
    const asterisk = screen.getByTestId('email-input-required');
    expect(asterisk).toBeInTheDocument();
    expect(asterisk).toHaveTextContent('*');
    expect(asterisk).toHaveStyle({ color: 'var(--color-text-error)' });
  });

  it('does not render an asterisk when required is omitted', () => {
    render(<FormField label="Email" data-testid="email-input" />);
    expect(screen.queryByTestId('email-input-required')).toBeNull();
  });

  it('sets aria-required when required is true', () => {
    render(<FormField label="Email" required data-testid="email-input" />);
    expect(screen.getByTestId('email-input')).toHaveAttribute(
      'aria-required',
      'true',
    );
    expect(screen.getByTestId('email-input')).toHaveAttribute('required');
  });

  it('sets aria-invalid and aria-describedby when error is present', () => {
    render(
      <FormField
        label="Email"
        id="email"
        error="Email is required"
        data-testid="email-input"
      />,
    );
    const input = screen.getByTestId('email-input');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'email-message');
    expect(screen.getByRole('alert')).toHaveTextContent('Email is required');
  });

  it('renders labelAccessory after the label when provided', () => {
    render(
      <FormField
        label="Company ID"
        labelAccessory={<button type="button">Info</button>}
      />,
    );
    expect(screen.getByText('Company ID')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Info' })).toBeInTheDocument();
  });

  it('defaults to md: Body 2 label and a 32px input', () => {
    render(<FormField label="Email" data-testid="email-input" />);
    expect(screen.getByText('Email')).toHaveStyle({
      'font-size': 'var(--text-font-size-sm)',
    });
    expect(screen.getByTestId('email-input').parentElement).toHaveStyleRule(
      'height',
      'var(--control-height-md)',
    );
  });

  it('scales the label and input with size', () => {
    render(<FormField label="Email" size="lg" data-testid="email-input" />);
    expect(screen.getByText('Email')).toHaveStyle({
      'font-size': 'var(--text-font-size-md)',
    });
    expect(screen.getByTestId('email-input').parentElement).toHaveStyleRule(
      'height',
      'var(--control-height-lg)',
    );
  });

  it('passes leadingIcon and trailing through to the input', () => {
    render(
      <FormField
        label="Search"
        leadingIcon={<svg data-testid="lead" />}
        trailing={<button type="button">Clear</button>}
      />,
    );
    expect(screen.getByTestId('lead')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });
});
