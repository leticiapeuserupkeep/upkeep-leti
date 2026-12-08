import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Field } from '../Field';
import { TimePicker } from './index';
import type { TimeRange } from './types';

const meta: Meta<typeof TimePicker> = {
  title: 'Components/Molecules/TimePicker',
  component: TimePicker,
  parameters: {
    docs: {
      description: {
        component: [
          'Pick a time of day, or a from–to range. The field is the shared field box (same border, focus glow, error and sizes as Text Field) with a clock icon and a clear X. The list opens below with the base motion.',
          '',
          '- `mode="time"` closes when a time is picked.',
          '- `mode="range"` shows From and To; To times before From are disabled; it closes when To is picked (or with Done).',
          '- With no value, the list starts on the slot of the time now, second from the top. The chosen time is light blue with blue semibold text; the times between a range are the lightest blue; the time now is semibold.',
          '- `step` sets the minutes between times (15 by default). Values are "HH:mm" (24h) strings; the field shows them in the locale.',
          '- For a date and a time together use the Date Picker with `mode="datetime"`.',
          '- Keyboard: arrows move, Home / End jump, Enter picks, Escape closes.',
        ].join('\n'),
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 280, minHeight: 360 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof TimePicker>;

export const Time: Story = {
  render: () => {
    const [v, setV] = useState<string | null>(null);
    return (
      <Field label="Starts at">
        <TimePicker
          placeholder="Select a time"
          value={v}
          onChange={setV}
          data-testid="story-time"
        />
      </Field>
    );
  },
};

export const Range: Story = {
  render: () => {
    const [v, setV] = useState<TimeRange>([null, null]);
    return (
      <Field label="Shift" hint="When the technician is on site">
        <TimePicker
          mode="range"
          placeholder="Any time"
          value={v}
          onChange={setV}
          step={30}
        />
      </Field>
    );
  },
};

export const Open: Story = {
  render: () => (
    <Field label="Shift">
      <TimePicker
        mode="range"
        defaultValue={['09:00', '17:00']}
        step={30}
        defaultOpen
      />
    </Field>
  ),
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Field label="Default">
        <TimePicker placeholder="Select a time" />
      </Field>
      <Field label="With value">
        <TimePicker defaultValue="14:30" />
      </Field>
      <Field label="Range">
        <TimePicker mode="range" defaultValue={['09:00', '17:00']} />
      </Field>
      <Field label="Error" error="Pick a time after the start">
        <TimePicker defaultValue="08:00" />
      </Field>
      <Field label="Disabled">
        <TimePicker defaultValue="14:30" disabled />
      </Field>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <TimePicker
          key={s}
          size={s}
          defaultValue="14:30"
          aria-label={`Size ${s}`}
        />
      ))}
    </div>
  ),
};
