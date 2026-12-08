import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { RadioGroup } from '../index';
import { Field } from '../../../molecules/Field';

const OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'high', label: 'High', description: 'Shown first' },
  { value: 'urgent', label: 'Urgent', disabled: true },
];

describe('RadioGroup', () => {
  it('renders a named group and picks one', () => {
    const onValueChange = jest.fn();
    render(
      <RadioGroup
        aria-label="Priority"
        options={OPTIONS}
        onValueChange={onValueChange}
        data-testid="prio"
      />,
    );
    expect(
      screen.getByRole('radiogroup', { name: 'Priority' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'High' }));
    expect(onValueChange).toHaveBeenCalledWith('high');
    expect(screen.getByRole('radio', { name: 'High' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByTestId('prio-option-low')).toBeInTheDocument();
  });

  it('links descriptions and disables options', () => {
    render(<RadioGroup aria-label="Priority" options={OPTIONS} />);
    expect(
      screen.getByRole('radio', { name: 'High' }),
    ).toHaveAccessibleDescription('Shown first');
    expect(screen.getByRole('radio', { name: 'Urgent' })).toBeDisabled();
  });

  it('takes its name and error from a Field', () => {
    render(
      <Field label="Priority" error="Pick a priority">
        <RadioGroup options={OPTIONS} />
      </Field>,
    );
    const group = screen.getByRole('radiogroup', { name: 'Priority' });
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Pick a priority');
  });
});
