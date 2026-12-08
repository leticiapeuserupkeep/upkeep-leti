import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox } from './index';
import type { CheckedState } from './types';
import { CHOICE_SIZES } from '../../utilities/ChoiceRow';

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Atoms/Checkbox',
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component: [
          'On/off for one thing, or several picks from a list. Sizes sm · md · lg (md standard); label right (default) or left; optional description; `indeterminate` for a parent of partly picked items.',
          '',
          '**Checked is accent blue** with a white mark (hover one step darker).',
          '',
          '**Replaces:** `@atomic/atoms` Checkbox, Radix Themes `Checkbox`, `core-components/FormCheckbox`.',
        ].join('\n'),
      },
    },
  },
  args: {
    label: 'Send me a copy',
    size: 'md',
    labelPosition: 'right',
    disabled: false,
    invalid: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: CHOICE_SIZES },
    labelPosition: { control: 'inline-radio', options: ['right', 'left'] },
  },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

const col: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};
const row: React.CSSProperties = {
  display: 'flex',
  gap: 32,
  alignItems: 'flex-start',
};

export const Playground: Story = {};

/** Unchecked, checked, indeterminate, disabled and invalid. */
export const States: Story = {
  render: () => (
    <div style={col}>
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Indeterminate" checked="indeterminate" />
      <Checkbox label="Disabled" disabled />
      <Checkbox label="Disabled checked" disabled defaultChecked />
      <Checkbox label="I accept the terms" invalid />
    </div>
  ),
};

/** sm 14px box · 12px text, md 16 · 14, lg 20 · 16. */
export const Sizes: Story = {
  render: () => (
    <div style={row}>
      {CHOICE_SIZES.map((s) => (
        <Checkbox
          key={s}
          size={s}
          label={`Size ${s}`}
          description="Second line"
          defaultChecked
        />
      ))}
    </div>
  ),
};

/** Label on the left (settings lists, tables of permissions). */
export const LabelLeft: Story = {
  render: () => (
    <div style={{ ...col, width: 280 }}>
      <Checkbox
        labelPosition="left"
        label="Work orders"
        defaultChecked
        style={{ display: 'flex', justifyContent: 'space-between' }}
      />
      <Checkbox
        labelPosition="left"
        label="Requests"
        style={{ display: 'flex', justifyContent: 'space-between' }}
      />
    </div>
  ),
};

/** Parent with indeterminate state over a list. */
export const SelectAll: Story = {
  render: function Render() {
    const items = ['Rooftop unit 3', 'Air handler 2', 'Boiler room pump'];
    const [picked, setPicked] = useState<string[]>(['Air handler 2']);
    const all: CheckedState =
      picked.length === items.length
        ? true
        : picked.length
        ? 'indeterminate'
        : false;
    return (
      <div style={col}>
        <Checkbox
          label="All assets"
          checked={all}
          onCheckedChange={() => setPicked(all === true ? [] : items)}
        />
        <div style={{ ...col, paddingLeft: 24 }}>
          {items.map((i) => (
            <Checkbox
              key={i}
              label={i}
              checked={picked.includes(i)}
              onCheckedChange={(v) =>
                setPicked((p) => (v ? [...p, i] : p.filter((x) => x !== i)))
              }
            />
          ))}
        </div>
      </div>
    );
  },
};
