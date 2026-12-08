import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import { Select } from '../index';
import { Field } from '../../Field';

// Radix Select uses pointer capture and scrollIntoView, which jsdom lacks.
beforeAll(() => {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.scrollIntoView = () => {};
});

const OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High', disabled: true },
];

const open = (trigger: HTMLElement) =>
  fireEvent.keyDown(trigger, { key: 'Enter' });

describe('Select', () => {
  it('renders a combobox with the placeholder', () => {
    render(
      <Select aria-label="Priority" placeholder="Choose" options={OPTIONS} />,
    );
    const trigger = screen.getByRole('combobox', { name: 'Priority' });
    expect(trigger).toHaveTextContent('Choose');
    expect(trigger).toHaveAttribute('data-placeholder');
  });

  it('shows the selected option', () => {
    render(
      <Select aria-label="Priority" defaultValue="medium" options={OPTIONS} />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Medium');
  });

  it('opens the list and picks an option', () => {
    const onValueChange = jest.fn();
    render(
      <Select
        aria-label="Priority"
        placeholder="Choose"
        options={OPTIONS}
        onValueChange={onValueChange}
        data-testid="prio"
      />,
    );
    open(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: 'Medium' }));
    expect(onValueChange).toHaveBeenCalledWith('medium');
    expect(screen.getByRole('combobox')).toHaveTextContent('Medium');
  });

  it('marks disabled options', () => {
    render(<Select aria-label="Priority" options={OPTIONS} />);
    open(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'High' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('works controlled', () => {
    const Controlled = () => {
      const [v, setV] = useState('low');
      return (
        <Select
          aria-label="Priority"
          value={v}
          onValueChange={setV}
          options={OPTIONS}
        />
      );
    };
    render(<Controlled />);
    open(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Medium' }));
    expect(screen.getByRole('combobox')).toHaveTextContent('Medium');
  });

  it('treats an empty value as no selection', () => {
    render(
      <Select
        aria-label="Priority"
        value=""
        placeholder="Choose"
        options={OPTIONS}
      />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Choose');
  });

  it('renders groups with labels', () => {
    render(
      <Select
        aria-label="Pick"
        options={[
          { label: 'Priority', options: OPTIONS },
          { label: 'Other', options: [{ value: 'x', label: 'X' }] },
        ]}
      />,
    );
    open(screen.getByRole('combobox'));
    expect(screen.getByText('Priority')).toBeInTheDocument();
    expect(screen.getByText('Other')).toBeInTheDocument();
  });

  it('takes label, id, error, size and description from a Field', () => {
    render(
      <Field label="Priority" error="Choose a priority" size="lg" required>
        <Select options={OPTIONS} data-testid="prio" />
      </Field>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Priority' });
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAttribute('data-invalid');
    expect(trigger).toHaveAttribute('aria-required', 'true');
    expect(trigger).toHaveAttribute(
      'aria-describedby',
      screen.getByRole('alert').id,
    );
    expect(trigger).toHaveStyleRule('height', 'var(--control-height-lg)');
  });

  it('defaults to md and follows the size prop', () => {
    const { rerender } = render(<Select aria-label="P" options={OPTIONS} />);
    expect(screen.getByRole('combobox')).toHaveStyleRule(
      'height',
      'var(--control-height-md)',
    );
    rerender(<Select aria-label="P" options={OPTIONS} size="sm" />);
    expect(screen.getByRole('combobox')).toHaveStyleRule(
      'height',
      'var(--control-height-sm)',
    );
  });

  it('does not open when disabled', () => {
    render(<Select aria-label="Priority" options={OPTIONS} disabled />);
    const trigger = screen.getByRole('combobox');
    expect(trigger).toBeDisabled();
    open(trigger);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('submits through a hidden native select when named', () => {
    const { container } = render(
      <form>
        <Select
          aria-label="Priority"
          name="priority"
          defaultValue="low"
          options={OPTIONS}
        />
      </form>,
    );
    const native = container.querySelector(
      'select[name="priority"]',
    ) as HTMLSelectElement;
    expect(native).not.toBeNull();
    expect(native.value).toBe('low');
  });

  describe('search past 10 options', () => {
    const MANY = Array.from({ length: 11 }, (_, i) => ({
      value: `a${i}`,
      label: `Asset ${i}`,
    }));

    it('shows a search box when there are more than 10 options', () => {
      render(
        <Select
          aria-label="Asset"
          placeholder="Choose"
          options={MANY}
          defaultOpen
        />,
      );
      expect(
        screen.getByRole('combobox', { name: 'Search' }),
      ).toBeInTheDocument();
    });

    it('filters and picks, keeping the value for forms', () => {
      const onValueChange = jest.fn();
      const { container } = render(
        <Select
          aria-label="Asset"
          options={MANY}
          name="asset"
          onValueChange={onValueChange}
          defaultOpen
        />,
      );
      fireEvent.change(screen.getByRole('combobox', { name: 'Search' }), {
        target: { value: 'Asset 10' },
      });
      const options = screen.getAllByRole('option');
      expect(options).toHaveLength(1);
      fireEvent.click(options[0]);
      expect(onValueChange).toHaveBeenCalledWith('a10');
      expect(
        container.querySelector('input[type="hidden"][name="asset"]'),
      ).toHaveValue('a10');
    });

    it('keeps the plain list at 10 or fewer, or when searchable is false', () => {
      const { rerender } = render(
        <Select aria-label="Priority" options={OPTIONS} defaultOpen />,
      );
      expect(
        screen.queryByRole('combobox', { name: 'Search' }),
      ).not.toBeInTheDocument();
      rerender(
        <Select
          aria-label="Asset"
          options={MANY}
          searchable={false}
          defaultOpen
        />,
      );
      expect(
        screen.queryByRole('combobox', { name: 'Search' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('addAction', () => {
    it('shows a fixed "Add" row, closes the list and runs the action', () => {
      const onClick = jest.fn();
      render(
        <Select
          aria-label="Asset"
          options={OPTIONS}
          addAction={{ label: 'Add asset', onClick }}
          data-testid="asset"
        />,
      );
      open(screen.getByTestId('asset'));
      fireEvent.click(screen.getByTestId('asset-add'));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('listbox')).toBeNull();
    });

    it('does not render the row by default', () => {
      render(
        <Select aria-label="Asset" options={OPTIONS} data-testid="asset" />,
      );
      open(screen.getByTestId('asset'));
      expect(screen.queryByTestId('asset-add')).toBeNull();
    });
  });
});
