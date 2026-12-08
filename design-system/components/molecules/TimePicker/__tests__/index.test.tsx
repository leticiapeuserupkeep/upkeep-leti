import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { TimePicker } from '../index';
import { Field } from '../../Field';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 2, 10, 14, 37));
});
afterEach(() => jest.useRealTimers());

const list = (testId: string, column: string) =>
  screen.getByTestId(`${testId}-${column}-list`);

describe('TimePicker', () => {
  it('starts on the current time slot without committing it', () => {
    const onChange = jest.fn();
    render(
      <TimePicker
        placeholder="Select a time"
        onChange={onChange}
        locale="en-US"
        data-testid="tp"
        defaultOpen
      />,
    );
    const chosen = within(list('tp', 'single')).getByRole('option', {
      selected: true,
    });
    expect(chosen).toHaveTextContent('2:30 PM');
    expect(chosen).toHaveAttribute('data-now');
    expect(screen.getByTestId('tp')).toHaveTextContent('Select a time');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('picks a time, shows it and closes', () => {
    const onChange = jest.fn();
    render(
      <TimePicker
        onChange={onChange}
        locale="en-US"
        data-testid="tp"
        defaultOpen
      />,
    );
    fireEvent.click(
      within(list('tp', 'single')).getByRole('option', { name: '9:15 AM' }),
    );
    expect(onChange).toHaveBeenCalledWith('09:15');
    expect(screen.getByTestId('tp')).toHaveTextContent('9:15 AM');
    expect(screen.queryByTestId('tp-panel')).not.toBeInTheDocument();
  });

  it('uses the step', () => {
    render(
      <TimePicker step={30} locale="en-US" data-testid="tp" defaultOpen />,
    );
    expect(within(list('tp', 'single')).getAllByRole('option')).toHaveLength(
      48,
    );
  });

  it('selects a range: To before From is disabled, picking To closes', () => {
    const onChange = jest.fn();
    render(
      <TimePicker
        mode="range"
        step={60}
        onChange={onChange}
        locale="en-US"
        data-testid="tp"
        defaultOpen
      />,
    );
    fireEvent.click(
      within(list('tp', 'from')).getByRole('option', { name: '9:00 AM' }),
    );
    expect(onChange).toHaveBeenLastCalledWith(['09:00', null]);
    const to = list('tp', 'to');
    expect(within(to).getByRole('option', { name: '8:00 AM' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    fireEvent.click(within(to).getByRole('option', { name: '8:00 AM' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.click(within(to).getByRole('option', { name: '5:00 PM' }));
    expect(onChange).toHaveBeenLastCalledWith(['09:00', '17:00']);
    expect(screen.getByTestId('tp')).toHaveTextContent('9:00 AM – 5:00 PM');
    expect(screen.queryByTestId('tp-panel')).not.toBeInTheDocument();
  });

  it('drops To when From moves past it', () => {
    const onChange = jest.fn();
    render(
      <TimePicker
        mode="range"
        step={60}
        defaultValue={['09:00', '12:00']}
        onChange={onChange}
        data-testid="tp"
        defaultOpen
      />,
    );
    fireEvent.click(
      within(list('tp', 'from')).getByRole('option', {
        name: /^(1:00\s?PM|13:00)$/,
      }),
    );
    expect(onChange).toHaveBeenLastCalledWith(['13:00', null]);
  });

  it('Done in a range with nothing picked keeps From on the time now', () => {
    const onChange = jest.fn();
    render(
      <TimePicker
        mode="range"
        onChange={onChange}
        data-testid="tp"
        defaultOpen
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(onChange).toHaveBeenCalledWith(['14:30', null]);
  });

  it('clears with the X without opening', () => {
    const onChange = jest.fn();
    render(
      <TimePicker
        defaultValue="14:30"
        onChange={onChange}
        placeholder="Pick"
        data-testid="tp"
      />,
    );
    fireEvent.click(screen.getByTestId('tp-clear'));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByTestId('tp')).toHaveTextContent('Pick');
  });

  it('moves with the arrow keys', () => {
    render(
      <TimePicker step={60} locale="en-US" data-testid="tp" defaultOpen />,
    );
    const l = list('tp', 'single');
    const two = within(l).getByRole('option', { name: '2:00 PM' });
    two.focus();
    fireEvent.keyDown(l, { key: 'ArrowDown' });
    expect(document.activeElement).toHaveTextContent('3:00 PM');
  });

  it('takes id, error and label from Field; disabled does not open', () => {
    render(
      <Field label="Starts at" error="Required">
        <TimePicker disabled data-testid="tp" />
      </Field>,
    );
    const trigger = screen.getByTestId('tp');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Starts at').closest('label')).toHaveAttribute(
      'for',
      trigger.id,
    );
    fireEvent.click(trigger);
    expect(screen.queryByTestId('tp-panel')).not.toBeInTheDocument();
  });
});
