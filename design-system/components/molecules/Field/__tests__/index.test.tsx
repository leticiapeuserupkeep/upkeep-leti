import React from 'react';
import { render, screen } from '@testing-library/react';
import 'jest-styled-components';
import { Field } from '../index';
import { Input } from '../../../atoms/Input';

describe('Field', () => {
  it('labels a DS Input through context, without extra props', () => {
    render(
      <Field label="Asset tag">
        <Input data-testid="tag" />
      </Field>,
    );
    expect(screen.getByLabelText('Asset tag')).toBe(screen.getByTestId('tag'));
  });

  it('uses the given id for the control', () => {
    render(
      <Field label="Asset tag" id="asset-tag">
        <Input />
      </Field>,
    );
    expect(screen.getByLabelText('Asset tag')).toHaveAttribute(
      'id',
      'asset-tag',
    );
  });

  it('labels any control when it is given the id', () => {
    render(
      <Field label="Priority" id="priority">
        <select id="priority">
          <option>High</option>
        </select>
      </Field>,
    );
    expect(screen.getByLabelText('Priority').tagName).toBe('SELECT');
  });

  it('shows the helper as 12px subtle text and describes the control', () => {
    render(
      <Field label="Email" hint="We never share it">
        <Input data-testid="email" />
      </Field>,
    );
    const hint = screen.getByText('We never share it');
    expect(hint).toHaveStyle({
      color: 'var(--color-text-subtle)',
      'font-size': 'var(--text-font-size-xs)',
    });
    expect(screen.getByTestId('email')).toHaveAttribute(
      'aria-describedby',
      hint.id,
    );
  });

  it('replaces the helper with a 12px red error and marks the control invalid', () => {
    render(
      <Field
        label="Email"
        hint="We never share it"
        error="Enter an email like name@company.com"
      >
        <Input data-testid="email" />
      </Field>,
    );
    expect(screen.queryByText('We never share it')).toBeNull();
    const error = screen.getByRole('alert');
    expect(error).toHaveTextContent('Enter an email like name@company.com');
    expect(error).toHaveStyle({
      color: 'var(--color-text-error)',
      'font-size': 'var(--text-font-size-xs)',
    });
    const input = screen.getByTestId('email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', error.id);
    expect(input.parentElement).toHaveAttribute('data-invalid');
  });

  it('marks required with an asterisk and on the control', () => {
    render(
      <Field label="Name" required data-testid="name">
        <Input data-testid="name-input" />
      </Field>,
    );
    expect(screen.getByTestId('name-required')).toHaveTextContent('*');
    const input = screen.getByTestId('name-input');
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('aria-required', 'true');
  });

  it('passes its size to the control and scales the label', () => {
    render(
      <Field label="Name" size="lg">
        <Input data-testid="name" />
      </Field>,
    );
    expect(screen.getByText('Name')).toHaveStyle({
      'font-size': 'var(--text-font-size-md)',
    });
    expect(screen.getByTestId('name').parentElement).toHaveStyleRule(
      'height',
      'var(--control-height-lg)',
    );
  });

  it('lets props on the control win over the Field', () => {
    render(
      <Field label="Name" size="lg" error="Required">
        <Input data-testid="name" size="sm" invalid={false} />
      </Field>,
    );
    const input = screen.getByTestId('name');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input.parentElement).toHaveStyleRule(
      'height',
      'var(--control-height-sm)',
    );
  });

  it('lays the label out to the left in a grid column', () => {
    const { container } = render(
      <Field label="Serial" labelPosition="left" labelWidth="120px">
        <Input />
      </Field>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveStyleRule('display', 'grid');
    expect(root).toHaveStyleRule(
      'grid-template-columns',
      '120px minmax(0,1fr)',
    );
  });

  it('stacks label, control and message by default', () => {
    const { container } = render(
      <Field label="Serial">
        <Input />
      </Field>,
    );
    expect(container.firstElementChild).toHaveStyleRule(
      'flex-direction',
      'column',
    );
  });
});
