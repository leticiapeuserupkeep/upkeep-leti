import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { RadioGroup } from './index';
import { Field } from '../../molecules/Field';
import { CHOICE_SIZES } from '../../utilities/ChoiceRow';

const OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const meta: Meta<typeof RadioGroup> = {
  title: 'Components/Atoms/Radio',
  component: RadioGroup,
  parameters: {
    docs: {
      description: {
        component: [
          'Pick exactly one of a few visible choices (2–6; more, use Select). Vertical or horizontal; sizes sm · md · lg (md standard); label right (default) or left; optional description per option.',
          '',
          '**Chosen is accent blue** (hover one step darker).',
          '',
          'Inside a `Field`, the Field label names the group and its error turns the circles red. Arrow keys move and choose.',
        ].join('\n'),
      },
    },
  },
  args: {
    options: OPTIONS,
    defaultValue: 'medium',
    size: 'md',
    orientation: 'vertical',
    labelPosition: 'right',
    'aria-label': 'Priority',
  },
  argTypes: {
    size: { control: 'inline-radio', options: CHOICE_SIZES },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
    },
    labelPosition: { control: 'inline-radio', options: ['right', 'left'] },
  },
};
export default meta;
type Story = StoryObj<typeof RadioGroup>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 48 }}>
      {CHOICE_SIZES.map((s) => (
        <RadioGroup
          key={s}
          size={s}
          options={OPTIONS}
          defaultValue="medium"
          aria-label={`Priority ${s}`}
        />
      ))}
    </div>
  ),
};

export const Horizontal: Story = { args: { orientation: 'horizontal' } };

/** Two lines per option. */
export const WithDescriptions: Story = {
  args: {
    'aria-label': 'Repeat',
    defaultValue: 'time',
    options: [
      {
        value: 'time',
        label: 'On a schedule',
        description: 'Every week, month or year',
      },
      {
        value: 'meter',
        label: 'By meter reading',
        description: 'When a meter passes a value',
      },
      {
        value: 'event',
        label: 'After an event',
        description: 'Coming soon',
        disabled: true,
      },
    ],
  },
};

/** In a Field: the label names the group; the error turns it red. */
export const InAField: Story = {
  render: function Render() {
    const [v, setV] = useState('');
    return (
      <Field
        label="Priority"
        required
        error={v ? undefined : 'Pick a priority'}
      >
        <RadioGroup
          options={OPTIONS}
          value={v}
          onValueChange={setV}
          orientation="horizontal"
        />
      </Field>
    );
  },
};

export const LabelLeft: Story = { args: { labelPosition: 'left' } };
