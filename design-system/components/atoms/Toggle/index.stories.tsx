import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Toggle } from './index';
import { CHOICE_SIZES } from '../../utilities/ChoiceRow';

const meta: Meta<typeof Toggle> = {
  title: 'Components/Atoms/Toggle',
  component: Toggle,
  parameters: {
    docs: {
      description: {
        component: [
          'On/off that applies right away (a setting). Use a Checkbox inside forms that are saved with a button. Sizes sm 28×16 · md 36×20 · lg 44×24 (md standard); label right (default) or left; optional description. The thumb slides with the base motion.',
          '',
          '**On is accent blue** (hover one step darker).',
          '',
          'Also exported as `Switch`. Legacy sizes `small` / `base` / `large` still work (sm / md / lg).',
        ].join('\n'),
      },
    },
  },
  args: {
    label: 'Email me when a request comes in',
    size: 'md',
    labelPosition: 'right',
    disabled: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: CHOICE_SIZES },
    labelPosition: { control: 'inline-radio', options: ['right', 'left'] },
  },
};
export default meta;
type Story = StoryObj<typeof Toggle>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Toggle label="Off" />
      <Toggle label="On" defaultChecked />
      <Toggle label="Disabled" disabled />
      <Toggle label="Disabled on" disabled defaultChecked />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
      {CHOICE_SIZES.map((s) => (
        <Toggle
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

/** Settings list: label left, switch at the end of the row. */
export const SettingsList: Story = {
  render: () => (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 360 }}
    >
      {['Allow public requests', 'Require a photo', 'Notify the requester'].map(
        (l, i) => (
          <Toggle
            key={l}
            label={l}
            description={
              i === 0 ? 'Anyone with the link can submit' : undefined
            }
            labelPosition="left"
            defaultChecked={i !== 1}
            style={{ display: 'flex', justifyContent: 'space-between' }}
          />
        ),
      )}
    </div>
  ),
};
