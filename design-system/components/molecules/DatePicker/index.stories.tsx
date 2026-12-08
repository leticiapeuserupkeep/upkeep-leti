import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Field } from '../Field';
import { DatePicker } from './index';
import type { DateRange } from './types';

const daysAgo = (n: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
};
const today = daysAgo(0);

const meta: Meta<typeof DatePicker> = {
  title: 'Components/Molecules/DatePicker',
  component: DatePicker,
  parameters: {
    docs: {
      description: {
        component: [
          'Pick a date, a date and a time, or a date range. The field is the shared field box (same border, focus glow, error and sizes as Text Field) with a calendar icon and a clear X. The calendar opens below with the base motion.',
          '',
          '- `mode="date"` closes when a day is picked.',
          '- `mode="datetime"` adds a time list; **Done** closes.',
          '- `mode="range"` closes when the second day is picked. Add `presets` ("Last 7 days") for filters.',
          '- Chosen days, range ends and times are light blue with blue semibold text, so Done stays the one strong action; the days between a range are the lightest blue. Today is semibold with a 1px light border and a blue dot. Days are 32px, radius 4, 2px apart.',
          '- Keyboard: arrows move, Enter picks, Page Up/Down change month, Escape closes.',
          '',
          '**Replaces:** `components/DateTimePicker`, `@atomic` DatePicker / DateRangePicker and MUI pickers.',
        ].join('\n'),
      },
    },
  },
  args: { placeholder: 'Select a date' },
  decorators: [
    (Story) => (
      <div style={{ width: 320, minHeight: 440 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof DatePicker>;

export const Date_: Story = {
  name: 'Date',
  render: (args) => {
    const [v, setV] = useState<Date | null>(null);
    return (
      <Field label="Due date" hint="When the work order should be done">
        <DatePicker
          placeholder={args.placeholder}
          mode="date"
          value={v}
          onChange={setV}
          data-testid="story-date"
        />
      </Field>
    );
  },
};

export const Open: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Field label="Due date">
      <DatePicker
        placeholder={args.placeholder}
        defaultOpen={args.defaultOpen}
        mode="date"
        defaultValue={today}
      />
    </Field>
  ),
};

export const DateTime: Story = {
  render: () => {
    const [v, setV] = useState<Date | null>(null);
    return (
      <Field label="Starts">
        <DatePicker
          mode="datetime"
          placeholder="Select date and time"
          value={v}
          onChange={setV}
          timeStep={30}
        />
      </Field>
    );
  },
};

export const Range: Story = {
  render: () => {
    const [v, setV] = useState<DateRange>([null, null]);
    return (
      <Field label="Created">
        <DatePicker
          mode="range"
          placeholder="Any date"
          value={v}
          onChange={setV}
          presets={[
            { label: 'Today', value: [today, today] },
            { label: 'Last 7 days', value: [daysAgo(6), today] },
            { label: 'Last 30 days', value: [daysAgo(29), today] },
            { label: 'Last 90 days', value: [daysAgo(89), today] },
          ]}
        />
      </Field>
    );
  },
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Field label="Default">
        <DatePicker placeholder="Select a date" />
      </Field>
      <Field label="With value">
        <DatePicker defaultValue={today} />
      </Field>
      <Field label="Error" error="Pick a date after the start date">
        <DatePicker defaultValue={today} />
      </Field>
      <Field label="Disabled">
        <DatePicker defaultValue={today} disabled />
      </Field>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <DatePicker
          key={s}
          size={s}
          defaultValue={today}
          aria-label={`Size ${s}`}
        />
      ))}
    </div>
  ),
};
