import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconArrowUp } from 'design-system/icons/outlined';
import { IconArrowDown } from 'design-system/icons/outlined';
import { IconMathEquals } from 'design-system/icons/outlined';
import { IconMapPin } from 'design-system/icons/outlined';
import { IconBox2 } from 'design-system/icons/outlined';
import { Badge } from '../../atoms/Badge';
import { Select } from './index';
import { Field } from '../Field';
import { Input } from '../../atoms/Input';
import { Button } from '../../atoms/Button';
import { FIELD_SIZES } from '../../utilities/FieldShell';

const FIGMA_URL =
  'https://www.figma.com/design/5JtLxTEzJmRYyB1Hj2RJKE/UpKeep-%E2%80%A2-Web-Kit?node-id=29-33473';

const PRIORITIES = [
  { value: 'none', label: 'None' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const meta: Meta<typeof Select> = {
  title: 'Components/Molecules/Select',
  component: Select,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          `Pick one option from a list. Matches the Figma Web Kit [dropdown](${FIGMA_URL}).`,
          'The trigger is the shared field box (same sizes, focus, error and disabled as Input); the list is',
          'the Context Menu with shadow-5. Keyboard: arrows, Enter, Escape and typing the first letters.',
          '',
          'Put it in a `Field` for the label, helper and error. Without one, pass `aria-label`.',
          '',
          '**Replaces:** `@radix-ui/themes` `Select` (46 files), `@atomic` DropdownSelect and Material-UI Select',
          'for single choice. For actions use the Dropdown menu; for search-as-you-type, a Combobox (coming).',
        ].join('\n'),
      },
    },
  },
  args: {
    options: PRIORITIES,
    placeholder: 'Choose a priority',
    'aria-label': 'Priority',
  },
  argTypes: { size: { control: 'inline-radio', options: FIELD_SIZES } },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320, minHeight: 260 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Select>;

const caption: React.CSSProperties = {
  fontSize: 'var(--text-font-size-xs)',
  color: 'var(--color-text-muted)',
  fontWeight: 'var(--font-weight-medium)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

export const Playground: Story = {};

/** Every state, as in the Figma master component. */
export const States: Story = {
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '90px 1fr',
        gap: 'var(--space-md)',
        alignItems: 'center',
      }}
    >
      <span style={caption}>Rest</span>
      <Select {...args} />
      <span style={caption}>Selected</span>
      <Select {...args} defaultValue="high" />
      <span style={caption}>Error</span>
      <Select {...args} invalid />
      <span style={caption}>Disabled</span>
      <Select {...args} defaultValue="low" disabled />
    </div>
  ),
};

/** Open on load: the list as in Figma "Active". */
export const Open: Story = {
  args: { defaultValue: 'medium', defaultOpen: true },
};

/** In a Field: label, helper and error, top or left. */
export const InAField: Story = {
  render: (args) => {
    const Demo = () => {
      const [priority, setPriority] = useState('');
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-xl)',
          }}
        >
          <Field
            label="Priority"
            required
            hint="Sorts the queue"
            error={priority ? undefined : 'Choose a priority'}
          >
            <Select
              {...args}
              aria-label={undefined}
              value={priority}
              onValueChange={setPriority}
            />
          </Field>
          <Field label="Location" labelPosition="left">
            <Select
              aria-label={undefined}
              placeholder="Choose a location"
              leadingIcon={<IconMapPin />}
              options={[
                { value: 'hq', label: 'Headquarters' },
                { value: 'wh', label: 'Culver City warehouse' },
              ]}
            />
          </Field>
        </div>
      );
    };
    return <Demo />;
  },
};

/** Shared control size scale: a Select, Input and Button of one size line up. */
export const Sizes: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 'none' }}>
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '60px 200px 200px max-content',
        gap: 'var(--space-md)',
        alignItems: 'center',
      }}
    >
      {FIELD_SIZES.map((size) => (
        <React.Fragment key={size}>
          <span style={caption}>{size}</span>
          <Select {...args} size={size} defaultValue="high" />
          <Input size={size} placeholder="Search" />
          <Button size={size}>Apply</Button>
        </React.Fragment>
      ))}
    </div>
  ),
};

/** Icons and groups. Long options end in an ellipsis and show the full text on hover. */
export const IconsGroupsAndTruncation: Story = {
  args: {
    defaultOpen: true,
    placeholder: 'Choose',
    options: [
      {
        label: 'Priority',
        options: [
          { value: 'high', label: 'High', icon: <IconArrowUp /> },
          { value: 'medium', label: 'Medium', icon: <IconMathEquals /> },
          { value: 'low', label: 'Low', icon: <IconArrowDown /> },
        ],
      },
      {
        label: 'Location',
        options: [
          {
            value: 'roof',
            label: 'Rooftop unit 3, north wing, building 4, mechanical room',
          },
          { value: 'lobby', label: 'Lobby', disabled: true },
        ],
      },
    ],
  },
};

/**
 * Two lines per option: the name, and under it a 12px subtle description
 * (here the asset's location). Icon on the left, a badge on the right.
 * The field shows only the icon and name once chosen.
 */
export const TwoLineOptions: Story = {
  args: {
    placeholder: 'Choose an asset',
    'aria-label': 'Asset',
    defaultOpen: true,
    options: [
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
        disabled: true,
        trailing: (
          <Badge size="xs" intent="neutral">
            Archived
          </Badge>
        ),
      },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360, minHeight: 300 }}>
        <Story />
      </div>
    ),
  ],
};

const LOCATIONS = [
  'Headquarters',
  'Building 4',
  'Culver City warehouse',
  'North plant',
  'South plant',
  'Distribution center',
  'Cold storage',
  'Parking structure',
  'Data center',
  'Training center',
  'Maintenance shop',
  'Loading dock',
  'Rooftop',
  'Boiler room',
  'Annex',
].map((label) => ({ value: label.toLowerCase().replace(/\s+/g, '-'), label }));

/**
 * More than 10 options: the list gets a search box on top, automatically.
 * Type to filter. `searchable={false}` keeps the plain list; `true` forces
 * the search on short lists.
 */
export const LongListWithSearch: Story = {
  args: {
    placeholder: 'Choose a location',
    'aria-label': 'Location',
    defaultOpen: true,
    options: LOCATIONS,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360, minHeight: 420 }}>
        <Story />
      </div>
    ),
  ],
};

/**
 * Forms only (pick an asset or a location when the person can also create
 * one): a fixed "+ Add …" row under the list. Never in filters or search, and
 * only when the create flow exists in the product.
 */
export const WithAddAction: Story = {
  args: {
    placeholder: 'Choose a location',
    'aria-label': 'Location',
    defaultOpen: true,
    options: LOCATIONS,
    addAction: { label: 'Add location', onClick: () => undefined },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360, minHeight: 460 }}>
        <Story />
      </div>
    ),
  ],
};
