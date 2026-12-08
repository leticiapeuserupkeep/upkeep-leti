import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconMagnifyingGlass } from 'design-system/icons/outlined';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { Input } from './index';
import { INPUT_SIZES, TRAILING_BUTTON_SIZE } from './constants';
import { Button, IconButton } from '../Button';
import { Badge } from '../Badge';
import type { InputSize } from './types';

const FIGMA_URL =
  'https://www.figma.com/design/5JtLxTEzJmRYyB1Hj2RJKE/UpKeep-%E2%80%A2-Web-Kit?node-id=17-10898';

const meta: Meta<typeof Input> = {
  title: 'Components/Atoms/Input',
  component: Input,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Single-line text input without a label. Matches the Figma Web Kit',
          `[text-field](${FIGMA_URL}) with Label off. For a labeled field with hint and error use **FormField**.`,
          '',
          'Built on DS tokens only (no Radix). Sizes follow the shared control scale, so an input and a',
          'button of the same size line up in a toolbar.',
          '',
          '**Replaces:** `@radix-ui/themes` `TextField.Root`, `@atomic/atoms/TextInput`, `core-components/Input`',
          'and Material-UI `TextField` for single-line text.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    size: { control: 'inline-radio', options: INPUT_SIZES },
    leadingIcon: { control: false },
    trailing: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Input>;

const label: React.CSSProperties = {
  fontSize: 'var(--text-font-size-xs)',
  color: 'var(--color-text-muted)',
  fontWeight: 'var(--font-weight-medium)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const grid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '90px 240px',
  gap: 'var(--space-md) var(--space-lg)',
  alignItems: 'center',
};

/** Change every prop from the Controls panel. */
export const Playground: Story = {
  args: {
    placeholder: 'Placeholder',
    size: 'md',
    invalid: false,
    disabled: false,
    readOnly: false,
  },
};

/** Every state, as in the Figma master component. Hover and focus the first one. */
export const States: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 'none' }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div style={grid}>
      <span style={label}>Rest</span>
      <Input placeholder="Placeholder" />
      <span style={label}>Filled</span>
      <Input defaultValue="Text" />
      <span style={label}>Error</span>
      <Input defaultValue="Text" invalid />
      <span style={label}>Disabled</span>
      <Input placeholder="Placeholder" disabled />
      <span style={label}>Read-only</span>
      <Input defaultValue="Text" readOnly />
    </div>
  ),
};

/**
 * Shared control size scale: the same size name is the same height as
 * Button and Badge (sm 24 · md 32 · lg 40 · xl 48). There is no `xs`.
 */
export const Sizes: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 'none' }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div
      style={{
        ...grid,
        gridTemplateColumns: '90px 240px max-content max-content',
      }}
    >
      <span style={label}>size</span>
      <span style={label}>Input</span>
      <span style={label}>Button</span>
      <span style={label}>Badge</span>
      {INPUT_SIZES.map((size) => (
        <React.Fragment key={size}>
          <span style={label}>{size}</span>
          <Input
            size={size}
            placeholder="Search"
            leadingIcon={<IconMagnifyingGlass />}
          />
          <Button size={size}>Save</Button>
          <Badge size={size} intent="success">
            Active
          </Badge>
        </React.Fragment>
      ))}
    </div>
  ),
};

const Clearable = ({ size }: { size: InputSize }) => {
  const [value, setValue] = useState('Mechanical room, building 4');
  return (
    <Input
      size={size}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder="Location"
      trailing={
        value ? (
          <IconButton
            variant="ghost"
            intent="neutral"
            size={TRAILING_BUTTON_SIZE[size]}
            icon={<IconCrossSmall />}
            aria-label="Clear"
            onClick={() => setValue('')}
          />
        ) : null
      }
    />
  );
};

/**
 * `leadingIcon` is decorative. `trailing` takes an IconButton one size down
 * (sm → xs, md → sm, lg → md, xl → lg) so it sits inside the border.
 */
export const IconsAndTrailing: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 'none' }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div style={grid}>
      {INPUT_SIZES.map((size) => (
        <React.Fragment key={size}>
          <span style={label}>{size}</span>
          <Clearable size={size} />
        </React.Fragment>
      ))}
    </div>
  ),
};

/**
 * DS rule: cut-off text shows an ellipsis. Read-only and disabled inputs also
 * show the full value in a tooltip on hover; editable ones scroll as you type.
 */
export const Truncation: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-sm)',
        width: 200,
      }}
    >
      <Input readOnly defaultValue="Rooftop unit 3, north wing, building 4" />
      <Input defaultValue="Rooftop unit 3, north wing, building 4" />
      <span
        style={{
          fontSize: 'var(--text-font-size-xs)',
          color: 'var(--color-text-muted)',
        }}
      >
        Hover the first (read-only) input to see the full value.
      </span>
    </div>
  ),
};

/** A toolbar row: filters, search and actions all share one height. */
export const InAToolbar: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 'none' }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div
      style={{ display: 'flex', gap: 'var(--space-xs)', alignItems: 'center' }}
    >
      <div style={{ width: 240 }}>
        <Input
          size="sm"
          placeholder="Search work orders"
          leadingIcon={<IconMagnifyingGlass />}
        />
      </div>
      <Badge size="sm" intent="neutral">
        12 results
      </Badge>
      <Button size="sm" variant="soft">
        Filters
      </Button>
      <Button size="sm">Create</Button>
    </div>
  ),
};
