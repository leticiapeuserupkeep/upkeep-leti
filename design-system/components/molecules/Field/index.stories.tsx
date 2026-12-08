import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconCircleInfo } from 'design-system/icons/outlined';
import { Field } from './index';
import { Input } from '../../atoms/Input';
import SearchField from '../SearchField';
import { FIELD_SIZES } from '../../utilities/FieldShell';

const meta: Meta<typeof Field> = {
  title: 'Components/Molecules/Field',
  component: Field,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Label, control and message for **any** form control. One set of rules for every field:',
          '',
          '- **Label** always visible: on top (default) or to the left (`labelPosition="left"`).',
          '- **Required**: red asterisk after the label.',
          '- **Helper** (`hint`): under the control, 12px, subtle.',
          "- **Error**: under the control in the helper's place, 12px, red. The control gets a red border and a red glow.",
          '- **Focus**: accent border and an accent glow (blur 2px, spread 4px, 30%).',
          '',
          'DS controls inside read the id, error, size and description from the Field. For other controls, pass `id` yourself.',
        ].join('\n'),
      },
    },
  },
  args: {
    label: 'Asset tag',
    hint: 'Printed on the sticker',
    size: 'md',
    labelPosition: 'top',
  },
  argTypes: {
    size: { control: 'inline-radio', options: FIELD_SIZES },
    labelPosition: { control: 'inline-radio', options: ['top', 'left'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Field>;

const caption: React.CSSProperties = {
  fontSize: 'var(--text-font-size-xs)',
  color: 'var(--color-text-muted)',
  fontWeight: 'var(--font-weight-medium)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

export const Playground: Story = {
  render: (args) => (
    <Field {...args}>
      <Input placeholder="AT-00012" />
    </Field>
  ),
};

/** Rest, helper, focus, error, error while focused. Click the fields to see the rings. */
export const States: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-xl)',
        maxWidth: 320,
      }}
    >
      <Field label="Rest">
        <Input placeholder="Placeholder" />
      </Field>
      <Field label="With helper" hint="Helper text: 12px, subtle">
        <Input placeholder="Placeholder" />
      </Field>
      <Field label="Focus" hint="Accent border + accent glow (spread 3px, 12%)">
        <Input placeholder="Focused on load" autoFocus />
      </Field>
      <Field
        label="Error"
        error="Error text: 12px, red, replaces the helper"
        required
      >
        <Input defaultValue="name@" />
      </Field>
      <Field label="Disabled" hint="Not editable right now">
        <Input placeholder="Placeholder" disabled />
      </Field>
    </div>
  ),
};

/**
 * Label to the left, for dense settings and detail forms. The label column
 * has a fixed width so fields line up; the message stays under the control.
 */
export const LabelLeft: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-md)',
      }}
    >
      <Field label="Name" labelPosition="left" required>
        <Input defaultValue="Rooftop unit 3" />
      </Field>
      <Field
        label="Serial number"
        labelPosition="left"
        hint="On the plate inside the door"
      >
        <Input placeholder="SN-0000" />
      </Field>
      <Field
        label="Model"
        labelPosition="left"
        error="Choose a model from the list"
      >
        <Input defaultValue="RTU" />
      </Field>
      <Field
        label="Barcode"
        labelPosition="left"
        labelAccessory={
          <IconCircleInfo
            size={14}
            color="var(--color-text-muted)"
            aria-label="Scanned by the mobile app"
          />
        }
      >
        <Input placeholder="Scan or type" />
      </Field>
    </div>
  ),
};

/** Label scales with the field; helper and error stay 12px. */
export const Sizes: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-xl)',
        maxWidth: 320,
      }}
    >
      {FIELD_SIZES.map((size) => (
        <Field key={size} size={size} label={`Size ${size}`} hint="Helper text">
          <Input placeholder="Placeholder" />
        </Field>
      ))}
    </div>
  ),
};

/** Any control fits: a DS SearchField, or a native control given the id. */
export const AnyControl: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-xl)',
        maxWidth: 320,
      }}
    >
      <Field label="Find an asset" hint="Searches name, tag and serial">
        <SearchField
          aria-label="Find an asset"
          clearLabel="Clear search"
          placeholder="Search"
        />
      </Field>
      <Field label="Priority" id="story-priority" error="Pick a priority">
        <select id="story-priority" style={{ height: 32 }}>
          <option>High</option>
          <option>Low</option>
        </select>
      </Field>
      <span style={caption}>
        The native select stands in for the DS Select, which comes next.
      </span>
    </div>
  ),
};
