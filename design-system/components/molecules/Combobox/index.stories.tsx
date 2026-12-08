import React, { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconBox2 } from 'design-system/icons/outlined';
import { IconMapPin } from 'design-system/icons/outlined';
import { IconPeople } from 'design-system/icons/outlined';
import { Combobox } from './index';
import { Field } from '../Field';
import { Badge } from '../../atoms/Badge';
import { Button } from '../../atoms/Button';
import { FIELD_SIZES } from '../../utilities/FieldShell';
import type { ComboboxMultipleProps, ComboboxOption } from './types';

const ASSETS: ComboboxOption[] = [
  {
    value: 'rtu3',
    label: 'Rooftop unit 3',
    description: 'Building 4 › Roof › North wing',
    icon: <IconBox2 />,
    trailing: (
      <Badge size="xs" intent="success">
        Active
      </Badge>
    ),
  },
  {
    value: 'ahu2',
    label: 'Air handler 2',
    description: 'Building 4 › Mechanical room',
    icon: <IconBox2 />,
    trailing: (
      <Badge size="xs" intent="warning">
        Down
      </Badge>
    ),
  },
  {
    value: 'pump1',
    label: 'Boiler room pump',
    description: 'HQ › Basement › Boiler room',
    icon: <IconBox2 />,
    trailing: (
      <Badge size="xs" intent="success">
        Active
      </Badge>
    ),
  },
  {
    value: 'ch1',
    label: 'Chiller 1',
    description: 'Culver City warehouse › Yard',
    icon: <IconBox2 />,
    trailing: (
      <Badge size="xs" intent="success">
        Active
      </Badge>
    ),
  },
  {
    value: 'ct1',
    label: 'Cooling tower',
    description: 'Culver City warehouse › Roof',
    icon: <IconBox2 />,
    trailing: (
      <Badge size="xs" intent="success">
        Active
      </Badge>
    ),
  },
  {
    value: 'fp1',
    label: 'Fire pump',
    description: 'HQ › Basement › Pump room',
    icon: <IconBox2 />,
    disabled: true,
    trailing: (
      <Badge size="xs" intent="neutral">
        Archived
      </Badge>
    ),
  },
  {
    value: 'gen1',
    label: 'Emergency generator, diesel, 500 kW, north yard enclosure',
    description: 'HQ › Yard › North enclosure',
    icon: <IconBox2 />,
    trailing: (
      <Badge size="xs" intent="success">
        Active
      </Badge>
    ),
  },
];

const PEOPLE: ComboboxOption[] = [
  {
    value: 'ana',
    label: 'Ana Torres',
    description: 'Technician · ana.torres@example.com',
  },
  {
    value: 'ben',
    label: 'Ben Okafor',
    description: 'Technician · ben.okafor@example.com',
  },
  {
    value: 'chen',
    label: 'Chen Wei',
    description: 'Limited technician · chen.wei@example.com',
  },
  {
    value: 'dina',
    label: 'Dina Haddad',
    description: 'Administrator · dina.haddad@example.com',
  },
  {
    value: 'hvac',
    label: 'HVAC team',
    description: 'Team · 6 people',
    icon: <IconPeople />,
  },
];

const meta: Meta<typeof Combobox> = {
  title: 'Components/Molecules/Combobox',
  component: Combobox,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Searchable picker, single or `multiple`, for long or remote lists (assets, locations, people).',
          'Brings the PM picker patterns into the DS with full keyboard and screen reader support:',
          '',
          '- Search on top; filters by name **and** description, or pass `onSearchChange` + `loading` for an API.',
          '- Multi: checkboxes, a header checkbox (mixed when some are picked) that selects or deselects the visible results, "M of N selected" and **Clear**; the list stays open.',
          '- Single: a check at the right of the chosen row; picking closes the list.',
          "- Options can have an icon, a second 12px subtle line (an asset's location) and content on the right.",
          '- The field shows the first choice and "+N" for the rest.',
          '',
          '**Replaces:** the `@atomic` DataSelection dropdowns (AssetsDropdown, UsersDropdown, LocationsDropdown…),',
          'SelectableList / MenuList pickers and `PeopleFilter`.',
        ].join('\n'),
      },
    },
  },
  args: {
    options: ASSETS,
    placeholder: 'Choose assets',
    'aria-label': 'Assets',
  },
  argTypes: { size: { control: 'inline-radio', options: FIELD_SIZES } },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360, minHeight: 460 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Combobox>;

/** Multi-select with search, results bar, two-line options. Open on load. */
export const MultiSelect: Story = {
  args: { multiple: true, defaultValue: ['rtu3', 'pump1'], defaultOpen: true },
};

/** Single choice with search: a check marks the chosen row. */
export const SingleWithSearch: Story = {
  args: {
    multiple: false,
    defaultValue: 'ahu2',
    placeholder: 'Choose an asset',
    defaultOpen: true,
  },
};

/** In a Field: label, helper, error, required. Like assigning a PM. */
export const InAField: Story = {
  render: () => {
    const Demo = () => {
      const [assignees, setAssignees] = useState<string[]>([]);
      const [location, setLocation] = useState('');
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-xl)',
          }}
        >
          <Field
            label="Assign to"
            required
            hint="People and teams who get this work order"
            error={
              assignees.length
                ? undefined
                : 'Assign at least one person or team'
            }
          >
            <Combobox
              multiple
              options={PEOPLE}
              placeholder="Choose people or teams"
              value={assignees}
              onValueChange={setAssignees}
            />
          </Field>
          <Field label="Location" labelPosition="left">
            <Combobox
              options={[
                {
                  value: 'hq',
                  label: 'Headquarters',
                  description: '1200 Main St',
                },
                {
                  value: 'b4',
                  label: 'Building 4',
                  description: 'Headquarters',
                },
                {
                  value: 'cc',
                  label: 'Culver City warehouse',
                  description: '9300 Jefferson Blvd',
                },
              ]}
              leadingIcon={<IconMapPin />}
              placeholder="Choose a location"
              value={location}
              onValueChange={setLocation}
            />
          </Field>
        </div>
      );
    };
    return <Demo />;
  },
};

/** Search an API: `onSearchChange` + `loading` (here faked with a 600ms delay). */
export const AsyncSearch: Story = {
  render: (args) => {
    const Demo = () => {
      const [query, setQuery] = useState('');
      const [results, setResults] = useState<ComboboxOption[]>(ASSETS);
      const [loading, setLoading] = useState(false);
      useEffect(() => {
        setLoading(true);
        const t = setTimeout(() => {
          const q = query.toLowerCase();
          setResults(ASSETS.filter((a) => a.label.toLowerCase().includes(q)));
          setLoading(false);
        }, 600);
        return () => clearTimeout(t);
      }, [query]);
      return (
        <Combobox
          {...(args as ComboboxMultipleProps)}
          multiple
          options={results}
          loading={loading}
          onSearchChange={setQuery}
        />
      );
    };
    return <Demo />;
  },
};

/** Shared control size scale: a Combobox lines up with Buttons of its size. */
export const Sizes: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 'none', minHeight: 0 }}>
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '60px 240px max-content',
        gap: 'var(--space-md)',
        alignItems: 'center',
      }}
    >
      {FIELD_SIZES.map((size) => (
        <React.Fragment key={size}>
          <span
            style={{
              fontSize: 'var(--text-font-size-xs)',
              color: 'var(--color-text-muted)',
            }}
          >
            {size}
          </span>
          <Combobox
            {...(args as ComboboxMultipleProps)}
            multiple
            size={size}
            defaultValue={['rtu3', 'ahu2', 'ch1']}
          />
          <Button size={size}>Apply</Button>
        </React.Fragment>
      ))}
    </div>
  ),
};

/**
 * As a toolbar filter (piloted in PM → schedule assignments): a muted
 * `valuePrefix` keeps the "Technicians: All" reading; choices show the
 * first name and "+N".
 */
export const AsToolbarFilter: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 'none', minHeight: 420 }}>
        <Story />
      </div>
    ),
  ],
  render: () => {
    const Demo = () => {
      const [techs, setTechs] = useState<string[]>([]);
      const [teams, setTeams] = useState<string[]>(['hvac']);
      return (
        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
          <div style={{ width: 240 }}>
            <Combobox
              multiple
              aria-label="Technicians"
              valuePrefix="Technicians:"
              placeholder="All"
              options={PEOPLE.slice(0, 4).map(
                ({ description: _description, ...p }) => p,
              )}
              value={techs}
              onValueChange={setTechs}
            />
          </div>
          <div style={{ width: 240 }}>
            <Combobox
              multiple
              aria-label="Teams"
              valuePrefix="Teams:"
              placeholder="All"
              options={[
                { value: 'hvac', label: 'HVAC team' },
                { value: 'elec', label: 'Electrical team' },
              ]}
              value={teams}
              onValueChange={setTeams}
            />
          </div>
          <Button
            size="md"
            variant="ghost"
            intent="neutral"
            disabled={!techs.length && !teams.length}
            onClick={() => {
              setTechs([]);
              setTeams([]);
            }}
          >
            Reset
          </Button>
        </div>
      );
    };
    return <Demo />;
  },
};

const PEOPLE_WITH_TYPE: ComboboxOption[] = [
  { value: 'unassigned', label: 'Unassigned' },
  {
    value: 'alex',
    label: 'Alex Moldiva',
    category: 'internal',
    trailing: (
      <Badge size="xs" intent="neutral">
        Limited Administrator
      </Badge>
    ),
  },
  {
    value: 'carla',
    label: 'Carla Benitez',
    category: 'internal',
    trailing: (
      <Badge size="xs" intent="neutral">
        Technician
      </Badge>
    ),
  },
  { value: 'acme', label: 'Acme HVAC', category: 'providers' },
  { value: 'cool', label: 'CoolAir Services', category: 'providers' },
  { value: 'tastemade', label: 'Tastemade', category: 'customers' },
];

/**
 * `filter` replaces the All / Internal / Providers / Customers tabs: one
 * menu next to the search box that narrows the list by each option's
 * `category`.
 */
export const WithFilter: Story = {
  args: {
    'aria-label': 'Assignee',
    placeholder: 'Choose who',
    options: PEOPLE_WITH_TYPE,
    defaultOpen: true,
    filter: {
      label: 'Type',
      options: [
        { value: 'internal', label: 'Internal' },
        { value: 'providers', label: 'Providers' },
        { value: 'customers', label: 'Customers' },
      ],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420, minHeight: 420 }}>
        <Story />
      </div>
    ),
  ],
};
