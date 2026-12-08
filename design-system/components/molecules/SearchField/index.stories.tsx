import React, { useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SearchField from './index';
import { FIELD_SIZES } from '../../utilities/FieldShell';
import { Button } from '../../atoms/Button';

const FIGMA_URL =
  'https://www.figma.com/design/5JtLxTEzJmRYyB1Hj2RJKE/UpKeep-%E2%80%A2-Web-Kit?node-id=26-1265';

const meta: Meta<typeof SearchField> = {
  title: 'Components/Molecules/SearchField',
  component: SearchField,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          `Search box for lists, tables and pickers. Matches the Figma Web Kit [search-bar](${FIGMA_URL}).`,
          'Same field box as Input (FieldShell) with a magnifying glass and a clear button that shows once there',
          'is text. **Escape** also clears. Use `debounceMs` when each change hits the API.',
          '',
          '**Replaces:** `@atomic/molecules` SearchBar, `components/SearchBar`, `core-components/SearchTextbox`',
          'and one-off search inputs.',
        ].join('\n'),
      },
    },
  },
  args: {
    'aria-label': 'Search',
    clearLabel: 'Clear search',
    placeholder: 'Search',
  },
  argTypes: { size: { control: 'inline-radio', options: FIELD_SIZES } },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SearchField>;

const label: React.CSSProperties = {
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
      <span style={label}>Rest</span>
      <SearchField {...args} />
      <span style={label}>Filled</span>
      <SearchField {...args} defaultValue="Pump" />
      <span style={label}>Error</span>
      <SearchField {...args} defaultValue="Pump" invalid />
      <span style={label}>Disabled</span>
      <SearchField {...args} disabled />
    </div>
  ),
};

/** Shared control size scale: match the toolbar the search sits in. */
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
        gridTemplateColumns: '90px 240px max-content',
        gap: 'var(--space-md)',
        alignItems: 'center',
      }}
    >
      {FIELD_SIZES.map((size) => (
        <React.Fragment key={size}>
          <span style={label}>{size}</span>
          <SearchField {...args} size={size} defaultValue="Pump" />
          <Button size={size} variant="soft">
            Filters
          </Button>
        </React.Fragment>
      ))}
    </div>
  ),
};

const ASSETS = [
  'Air handler 2',
  'Boiler room pump',
  'Chiller 1',
  'Cooling tower',
  'Fire pump',
  'Rooftop unit 3',
];

/** Filters a list as you type (300ms debounce). Press Escape to clear. */
export const FilteringAList: Story = {
  render: (args) => {
    const Demo = () => {
      const [query, setQuery] = useState('');
      const results = useMemo(
        () =>
          ASSETS.filter((a) => a.toLowerCase().includes(query.toLowerCase())),
        [query],
      );
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-sm)',
          }}
        >
          <SearchField
            {...args}
            placeholder="Search assets"
            debounceMs={300}
            onValueChange={setQuery}
          />
          <ul
            style={{
              margin: 0,
              paddingLeft: 'var(--space-md)',
              fontSize: 'var(--text-font-size-sm)',
            }}
          >
            {results.map((r) => (
              <li key={r}>{r}</li>
            ))}
            {!results.length && (
              <li style={{ color: 'var(--color-text-muted)' }}>No results</li>
            )}
          </ul>
        </div>
      );
    };
    return <Demo />;
  },
};
