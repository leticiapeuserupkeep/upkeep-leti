import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { DatePicker } from '../index';
import { Field } from '../../Field';

// The repo maps react-datepicker to an empty mock; these tests need the real calendar.
jest.mock('react-datepicker', () =>
  jest.requireActual('react-datepicker/dist/index.js'),
);

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const MAR_10 = new Date(2026, 2, 10);
const dayButton = (panel: HTMLElement, day: number) =>
  Array.from(
    panel.querySelectorAll<HTMLElement>('.react-datepicker__day'),
  ).find(
    (el) =>
      el.textContent === String(day) && !el.className.includes('outside-month'),
  ) as HTMLElement;

describe('DatePicker', () => {
  it('shows the placeholder and opens the calendar', () => {
    render(<DatePicker placeholder="Select a date" data-testid="dp" />);
    const trigger = screen.getByTestId('dp');
    expect(trigger).toHaveTextContent('Select a date');
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(trigger);
    expect(screen.getByTestId('dp-panel')).toBeInTheDocument();
  });

  it('picks a day, shows it formatted and closes', () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        defaultValue={MAR_10}
        onChange={onChange}
        locale="en-US"
        data-testid="dp"
        defaultOpen
      />,
    );
    fireEvent.click(dayButton(screen.getByTestId('dp-panel'), 15));
    const picked = onChange.mock.calls[0][0] as Date;
    expect(picked.getDate()).toBe(15);
    expect(picked.getMonth()).toBe(2);
    expect(screen.getByTestId('dp')).toHaveTextContent('Mar 15, 2026');
    expect(screen.queryByTestId('dp-panel')).not.toBeInTheDocument();
  });

  it('clears with the X without opening', () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        defaultValue={MAR_10}
        onChange={onChange}
        placeholder="Pick"
        data-testid="dp"
      />,
    );
    fireEvent.click(screen.getByTestId('dp-clear'));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByTestId('dp')).toHaveTextContent('Pick');
    expect(screen.queryByTestId('dp-panel')).not.toBeInTheDocument();
  });

  it('selects a range in two clicks', () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        mode="range"
        defaultValue={[MAR_10, null]}
        onChange={onChange}
        locale="en-US"
        data-testid="dp"
        defaultOpen
      />,
    );
    fireEvent.click(dayButton(screen.getByTestId('dp-panel'), 12));
    const last = onChange.mock.calls[onChange.mock.calls.length - 1][0] as [
      Date | null,
      Date | null,
    ];
    expect(last[0]?.getDate()).toBe(10);
    expect(last[1]?.getDate()).toBe(12);
    expect(screen.getByTestId('dp')).toHaveTextContent(
      'Mar 10, 2026 – Mar 12, 2026',
    );
  });

  it('applies a preset', () => {
    const onChange = jest.fn();
    const preset: [Date, Date] = [new Date(2026, 2, 1), new Date(2026, 2, 7)];
    render(
      <DatePicker
        mode="range"
        onChange={onChange}
        presets={[{ label: 'First week', value: preset }]}
        data-testid="dp"
        defaultOpen
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'First week' }));
    expect(onChange).toHaveBeenCalledWith(preset);
  });

  it('keeps the panel open in datetime mode until Done', () => {
    render(
      <DatePicker
        mode="datetime"
        defaultValue={MAR_10}
        data-testid="dp"
        defaultOpen
      />,
    );
    fireEvent.click(dayButton(screen.getByTestId('dp-panel'), 11));
    expect(screen.getByTestId('dp-panel')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByTestId('dp-panel')).not.toBeInTheDocument();
  });

  it('datetime with no value starts on the current time slot and Done keeps it', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 2, 10, 14, 37));
    const onChange = jest.fn();
    render(
      <DatePicker
        mode="datetime"
        timeStep={15}
        onChange={onChange}
        data-testid="dp"
        defaultOpen
      />,
    );
    const panel = screen.getByTestId('dp-panel');
    expect(
      panel.querySelector('.react-datepicker__time-list-item--selected'),
    ).toHaveTextContent('2:30 PM');
    expect(screen.getByTestId('dp')).not.toHaveTextContent('2:30');
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    const picked = onChange.mock.calls[0][0] as Date;
    expect([picked.getDate(), picked.getHours(), picked.getMinutes()]).toEqual([
      10, 14, 30,
    ]);
    jest.useRealTimers();
  });

  it('takes id, error and label from Field', () => {
    render(
      <Field label="Due date" error="Required">
        <DatePicker data-testid="dp" />
      </Field>,
    );
    const trigger = screen.getByTestId('dp');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Due date').closest('label')).toHaveAttribute(
      'for',
      trigger.id,
    );
  });

  it('does not open when disabled', () => {
    render(<DatePicker disabled data-testid="dp" />);
    fireEvent.click(screen.getByTestId('dp'));
    expect(screen.queryByTestId('dp-panel')).not.toBeInTheDocument();
  });
});
