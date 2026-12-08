import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../../atoms/Button';
import { Combobox } from '../Combobox';
import { Dropdown } from '../Dropdown';
import { SearchField } from '../SearchField';
import { ListToolbar } from '../ListToolbar';
import { SortMenu } from '../SortMenu';
import { ColumnsMenu } from '../ColumnsMenu';
import type { ColumnsMenuItem } from '../ColumnsMenu';
import type { SortValue } from '../SortMenu';
import { FilterBar, FilterChip } from './index';

const meta: Meta<typeof FilterBar> = {
  title: 'Components/Molecules/FilterBar',
  component: FilterBar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'The filter toolbar of a list. It **only draws**: the filters, URL params and saved views stay with the screen.',
          '',
          '- **Top bar:** is its own component, `ListToolbar` (results count, Sort, Columns, Search; light background with a border). Use it above the filter row or without it.',
          '- **Filter row:** no background, 12px above and below; the "Filters" button (gray outline, with a soft blue count badge when filters are applied), a divider, the quick-filter chips, "Reset" and the view actions (Save view).',
          '- **Long lists:** a `FilterChip` is only the trigger. Up to 10 options open a Menu with checkboxes; more than 10 (locations, assets, people) must open a multiple Combobox with search, checkboxes, Select all and Clear.',
          '- **FilterChip:** outline gray at rest ("Status"); same button with a soft blue count badge when it has values ("Status 2"). Put it inside a `Dropdown.Trigger` or a Combobox: it is a plain button.',
          '- The chips scroll sideways when they do not fit; the scrollbar is hidden.',
        ].join('\n'),
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof FilterBar>;

const SORT_OPTIONS = [
  { value: 'wo', label: 'WO #' },
  { value: 'title', label: 'Work order title' },
  { value: 'due', label: 'Due date' },
  { value: 'created', label: 'Date created' },
  { value: 'status', label: 'Status' },
];
const COLUMNS: ColumnsMenuItem[] = [
  { key: 'wo', label: 'WO #', visible: true, locked: true },
  { key: 'title', label: 'Work order title', visible: true },
  { key: 'status', label: 'Status', visible: true },
  { key: 'priority', label: 'Priority', visible: true },
  { key: 'due', label: 'Due date', visible: false },
  { key: 'assigned', label: 'Assigned to', visible: false },
];
const STATUSES = ['Open', 'In progress', 'On hold', 'Done'];
const PRIORITIES = ['None', 'Low', 'Medium', 'High'];
const LOCATIONS = [
  'Headquarters',
  'Building 1',
  'Building 2',
  'Building 3',
  'Warehouse A',
  'Warehouse B',
  'Rooftop',
  'Parking garage',
  'Loading dock',
  'Server room',
  'Cafeteria',
  'Lobby',
  'Training center',
  'Maintenance shop',
];
const ASSETS = Array.from(
  { length: 24 },
  (_, i) => `Asset ${String(i + 1).padStart(3, '0')}`,
);
const PEOPLE = [
  'Ana Torres',
  'Bruno Díaz',
  'Carla Ruiz',
  'Diego Paz',
  'Elena Sosa',
  'Fabián Luna',
  'Gabriela Mora',
  'Hugo Pérez',
  'Inés Vega',
  'Julián Ríos',
  'Karina Soto',
  'Lucas Ibarra',
];

const ChipMenu = ({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
}) => (
  <Dropdown.Root>
    <Dropdown.Trigger>
      <FilterChip label={label} value={value} />
    </Dropdown.Trigger>
    <Dropdown.Content align="start" minWidth={200}>
      {options.map((o) => (
        <Dropdown.CheckboxItem
          key={o}
          checked={value.includes(o)}
          onCheckedChange={(on) =>
            onChange(on ? [...value, o] : value.filter((x) => x !== o))
          }
          onSelect={(e) => e.preventDefault()}
        >
          {o}
        </Dropdown.CheckboxItem>
      ))}
    </Dropdown.Content>
  </Dropdown.Root>
);

/**
 * Up to 10 options: a Menu with checkboxes. More than 10: a Combobox with
 * search (DS rule). Both open from the same FilterChip.
 */
const FilterMenu = ({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
}) =>
  options.length > 10 ? (
    <Combobox
      multiple
      aria-label={label}
      options={options.map((o) => ({ value: o, label: o }))}
      value={value}
      onValueChange={onChange}
      renderTrigger={({ labels }) => (
        <FilterChip label={label} value={labels} />
      )}
    />
  ) : (
    <ChipMenu
      label={label}
      options={options}
      value={value}
      onChange={onChange}
    />
  );

export const Default: Story = {
  render: () => {
    const [status, setStatus] = useState<string[]>([
      'Open',
      'In progress',
      'On hold',
    ]);
    const [priority, setPriority] = useState<string[]>([]);
    const [location, setLocation] = useState<string[]>([]);
    const [asset, setAsset] = useState<string[]>([]);
    const [people, setPeople] = useState<string[]>([]);
    const [search, setSearch] = useState('');
    const [columns, setColumns] = useState(COLUMNS);
    const [sort, setSort] = useState<SortValue>({
      key: 'created',
      direction: 'desc',
    });
    const applied = [status, priority, location, asset, people].filter(
      (v) => v.length,
    ).length;
    return (
      <>
        <ListToolbar
          resultsLabel="142 results"
          search={
            <SearchField
              value={search}
              onValueChange={setSearch}
              placeholder="Search"
              aria-label="Search work orders"
              clearLabel="Clear search"
              size="md"
            />
          }
        >
          <SortMenu
            options={SORT_OPTIONS}
            value={sort}
            onValueChange={setSort}
          />
          <ColumnsMenu value={columns} onValueChange={setColumns} />
        </ListToolbar>
        <FilterBar
          allFilters={{ count: applied, onClick: () => undefined }}
          showReset={applied > 0}
          onReset={() => {
            setStatus([]);
            setPriority([]);
            setLocation([]);
            setAsset([]);
            setPeople([]);
          }}
          actions={
            <Button variant="ghost" intent="base" size="md">
              Save view
            </Button>
          }
        >
          <ChipMenu
            label="Status"
            options={STATUSES}
            value={status}
            onChange={setStatus}
          />
          <ChipMenu
            label="Priority"
            options={PRIORITIES}
            value={priority}
            onChange={setPriority}
          />
          <FilterMenu
            label="Location"
            options={LOCATIONS}
            value={location}
            onChange={setLocation}
          />
          <FilterMenu
            label="Asset"
            options={ASSETS}
            value={asset}
            onChange={setAsset}
          />
          <FilterMenu
            label="Assigned to"
            options={PEOPLE}
            value={people}
            onChange={setPeople}
          />
        </FilterBar>
      </>
    );
  },
};

export const Chips: Story = {
  name: 'FilterChip states',
  render: () => (
    <div
      style={{
        display: 'flex',
        gap: 12,
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      <FilterChip label="Status" />
      <FilterChip label="Priority" />
      <FilterChip label="Status" value={['Open']} />
      <FilterChip label="Status" value={['Open', 'In progress', 'On hold']} />
      <FilterChip
        label="Location"
        value={['Tastemade headquarters, Building 3']}
      />
      <FilterChip label="Disabled" disabled />
      <FilterChip label="Small" size="sm" />
    </div>
  ),
};

export const WithoutToolbar: Story = {
  args: {
    allFilters: { count: 0, onClick: () => undefined },
    children: (
      <>
        <FilterChip label="Status" />
        <FilterChip label="Priority" />
      </>
    ),
  },
};

export const ManyChips: Story = {
  name: 'Many chips (scrolls sideways)',
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <FilterBar
        allFilters={{ count: 0, onClick: () => undefined }}
        showReset
        actions={
          <Button variant="ghost" intent="base">
            Save view
          </Button>
        }
      >
        {[
          'Status',
          'Priority',
          'Location',
          'Asset',
          'Assigned to',
          'Category',
          'Team',
          'Vendor',
        ].map((l) => (
          <FilterChip key={l} label={l} />
        ))}
      </FilterBar>
    </div>
  ),
};
