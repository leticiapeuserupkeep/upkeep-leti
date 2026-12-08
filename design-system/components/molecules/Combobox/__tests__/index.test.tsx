import React, { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import 'jest-styled-components';
import { Combobox } from '../index';
import { Field } from '../../Field';

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

const OPTIONS = [
  { value: 'rtu', label: 'Rooftop unit 3', description: 'Building 4 › Roof' },
  {
    value: 'ahu',
    label: 'Air handler 2',
    description: 'Building 4 › Mechanical room',
  },
  { value: 'ch', label: 'Chiller 1', description: 'Culver City warehouse' },
  { value: 'fp', label: 'Fire pump', description: 'HQ', disabled: true },
];

const openList = () => fireEvent.click(screen.getByTestId('assets'));
const search = () => screen.getByRole('combobox', { name: 'Search' });

describe('Combobox', () => {
  it('shows the placeholder and opens a searchable listbox', () => {
    render(
      <Combobox
        aria-label="Assets"
        placeholder="Choose assets"
        options={OPTIONS}
        data-testid="assets"
      />,
    );
    expect(screen.getByTestId('assets')).toHaveTextContent('Choose assets');
    openList();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(search()).toHaveFocus();
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('filters by label and by description', () => {
    render(
      <Combobox aria-label="Assets" options={OPTIONS} data-testid="assets" />,
    );
    openList();
    fireEvent.change(search(), { target: { value: 'culver' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Chiller 1Culver City warehouse',
    ]);
    fireEvent.change(search(), { target: { value: 'zzz' } });
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('single: picks with the keyboard, closes and shows the choice', () => {
    const onValueChange = jest.fn();
    render(
      <Combobox
        aria-label="Assets"
        options={OPTIONS}
        onValueChange={onValueChange}
        data-testid="assets"
      />,
    );
    openList();
    fireEvent.keyDown(search(), { key: 'ArrowDown' });
    expect(search()).toHaveAttribute(
      'aria-activedescendant',
      screen.getAllByRole('option')[1].id,
    );
    fireEvent.keyDown(search(), { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith('ahu');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByTestId('assets')).toHaveTextContent('Air handler 2');
  });

  it('skips disabled options with the arrows and ignores clicks on them', () => {
    const onValueChange = jest.fn();
    render(
      <Combobox
        aria-label="Assets"
        options={OPTIONS}
        onValueChange={onValueChange}
        data-testid="assets"
      />,
    );
    openList();
    fireEvent.keyDown(search(), { key: 'ArrowUp' }); // wraps to the last enabled
    expect(search()).toHaveAttribute(
      'aria-activedescendant',
      screen.getAllByRole('option')[2].id,
    );
    fireEvent.click(screen.getByRole('option', { name: /Fire pump/ }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('multiple: toggles, stays open, shows counts and +N', () => {
    const Demo = () => {
      const [v, setV] = useState<string[]>([]);
      return (
        <Combobox
          multiple
          aria-label="Assets"
          options={OPTIONS}
          value={v}
          onValueChange={setV}
          data-testid="assets"
        />
      );
    };
    render(<Demo />);
    openList();
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'aria-multiselectable',
      'true',
    );
    fireEvent.click(screen.getByRole('option', { name: /Rooftop/ }));
    fireEvent.click(screen.getByRole('option', { name: /Chiller/ }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Rooftop/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByTestId('assets-results')).toHaveTextContent(
      '2 of 4 selected',
    );
    expect(screen.getByTestId('assets')).toHaveTextContent('Rooftop unit 3+1');
    fireEvent.click(screen.getByRole('option', { name: /Rooftop/ }));
    expect(screen.getByTestId('assets-results')).toHaveTextContent(
      '1 of 4 selected',
    );
  });

  it('Select all picks the visible enabled results; Clear empties', () => {
    const onValueChange = jest.fn();
    render(
      <Combobox
        multiple
        aria-label="Assets"
        options={OPTIONS}
        onValueChange={onValueChange}
        data-testid="assets"
      />,
    );
    openList();
    fireEvent.change(search(), { target: { value: 'building 4' } });
    fireEvent.click(screen.getByTestId('assets-select-all'));
    expect(onValueChange).toHaveBeenLastCalledWith(['rtu', 'ahu']);
    fireEvent.click(screen.getByTestId('assets-clear'));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it('the header checkbox is mixed with some picked and deselects the visible ones when all are on', () => {
    const onValueChange = jest.fn();
    render(
      <Combobox
        multiple
        aria-label="Assets"
        options={OPTIONS}
        defaultValue={['rtu']}
        onValueChange={onValueChange}
        data-testid="assets"
      />,
    );
    openList();
    const box = screen.getByTestId('assets-select-all');
    expect(box).toHaveAttribute('aria-checked', 'mixed');
    fireEvent.click(box);
    expect(onValueChange).toHaveBeenLastCalledWith(
      OPTIONS.filter((o) => !o.disabled).map((o) => o.value),
    );
    fireEvent.click(screen.getByTestId('assets-select-all'));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it('hands search to the screen with onSearchChange and shows loading', () => {
    const onSearchChange = jest.fn();
    render(
      <Combobox
        aria-label="Assets"
        options={[]}
        loading
        onSearchChange={onSearchChange}
        data-testid="assets"
      />,
    );
    openList();
    fireEvent.change(search(), { target: { value: 'pump' } });
    expect(onSearchChange).toHaveBeenCalledWith('pump');
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('uses localized labels', () => {
    render(
      <Combobox
        multiple
        aria-label="Activos"
        options={OPTIONS}
        data-testid="assets"
        labels={{
          search: 'Buscar',
          results: (n) => `${n} resultados`,
          selected: (n, total) => `${n} de ${total} elegidos`,
          selectAll: 'Todos',
          clear: 'Limpiar',
        }}
      />,
    );
    openList();
    expect(
      screen.getByRole('combobox', { name: 'Buscar' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('assets-results')).toHaveTextContent(
      '4 resultados',
    );
    expect(
      within(screen.getByTestId('assets-results')).getByLabelText('Todos'),
    ).toBeInTheDocument();
  });

  it('takes label, error and size from a Field, but not into its search box', () => {
    render(
      <Field label="Assets" error="Pick one" size="lg" id="assets-field">
        <Combobox options={OPTIONS} data-testid="assets" />
      </Field>,
    );
    const trigger = screen.getByLabelText('Assets');
    expect(trigger).toBe(screen.getByTestId('assets'));
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveStyleRule('height', 'var(--control-height-lg)');
    openList();
    expect(search()).not.toHaveAttribute('id', 'assets-field');
    expect(search()).not.toHaveAttribute('aria-invalid');
  });

  it('does not open when disabled', () => {
    render(
      <Combobox
        aria-label="Assets"
        options={OPTIONS}
        disabled
        data-testid="assets"
      />,
    );
    openList();
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('multiple: Enter ticks each highlighted row in turn', () => {
    const Demo = () => {
      const [v, setV] = useState<string[]>([]);
      return (
        <Combobox
          multiple
          aria-label="Assets"
          options={OPTIONS}
          value={v}
          onValueChange={setV}
          data-testid="assets"
        />
      );
    };
    render(<Demo />);
    openList();
    fireEvent.keyDown(search(), { key: 'Enter' });
    fireEvent.keyDown(search(), { key: 'ArrowDown' });
    fireEvent.keyDown(search(), { key: 'Enter' });
    const opts = screen.getAllByRole('option');
    expect(opts[0]).toHaveAttribute('aria-selected', 'true');
    expect(opts[1]).toHaveAttribute('aria-selected', 'true');
  });

  it('renderTrigger: opens the same searchable list from your own trigger and gets the chosen labels', () => {
    render(
      <Combobox
        multiple
        aria-label="Assets"
        options={OPTIONS}
        defaultValue={['ahu']}
        renderTrigger={({ labels, open }) => (
          <button type="button" data-testid="chip" data-open={open}>
            Assets: {labels.join(', ')}
          </button>
        )}
      />,
    );
    expect(screen.getByTestId('chip')).toHaveTextContent(
      'Assets: Air handler 2',
    );
    fireEvent.click(screen.getByTestId('chip'));
    expect(screen.getByTestId('chip')).toHaveAttribute('data-open', 'true');
    expect(search()).toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: /Chiller 1/ }));
    expect(screen.getByTestId('chip')).toHaveTextContent('Chiller 1');
  });

  it('addAction: fixed "Add" row closes the list and runs the action', () => {
    const onClick = jest.fn();
    render(
      <Combobox
        multiple
        aria-label="Assets"
        options={OPTIONS}
        addAction={{ label: 'Add asset', onClick }}
        data-testid="assets"
      />,
    );
    openList();
    fireEvent.click(screen.getByTestId('assets-add'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('filter: narrows the list by category next to the search box', () => {
    const onValueChange = jest.fn();
    render(
      <Combobox
        aria-label="Assignee"
        options={[
          { value: 'a', label: 'Alex', category: 'internal' },
          { value: 'b', label: 'Bruno', category: 'providers' },
          { value: 'c', label: 'Carla', category: 'internal' },
        ]}
        filter={{
          label: 'Type',
          options: [
            { value: 'internal', label: 'Internal' },
            { value: 'providers', label: 'Providers' },
          ],
          onValueChange,
        }}
        data-testid="assets"
      />,
    );
    openList();
    expect(screen.getAllByRole('option')).toHaveLength(3);
    const trigger = screen.getByTestId('assets-filter');
    expect(trigger).toHaveTextContent('All');
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: 'Enter' });
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Providers' }));
    expect(onValueChange).toHaveBeenCalledWith('providers');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Bruno',
    ]);
    expect(screen.getByTestId('assets-filter')).toHaveTextContent('Providers');
  });
});
