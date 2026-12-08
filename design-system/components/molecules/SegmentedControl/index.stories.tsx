import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconBulletList } from 'design-system/icons/outlined';
import { IconKanbanView } from 'design-system/icons/outlined';
import SegmentedControl from './index';

const meta: Meta<typeof SegmentedControl.Root> = {
  title: 'Components/Molecules/SegmentedControl',
  component: SegmentedControl.Root,
  parameters: {
    docs: {
      description: {
        component: [
          'SegmentedControl picks one of 2–5 options that change how the same content is shown (List / Board, Day / Week / Month). Headless Radix ToggleGroup (single).',
          '',
          '- `size`: sm 24px, md 32px (default), lg 40px, same heights as Button.',
          '- Gray track; the selected option is a white raised pill with medium text. Always one option on. Not blue: blue is for actions and chosen values.',
          '- Optional `icon` before the label; `fullWidth` shares the width.',
          '- Keyboard: arrows move, Space / Enter select.',
          '- Use **Tabs** for views with their own content, **Radio** for a form choice that needs a label each.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    fullWidth: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof SegmentedControl.Root>;

export const Default: Story = {
  args: { size: 'md', fullWidth: false },
  render: (args) => (
    <SegmentedControl.Root aria-label="View" defaultValue="list" {...args}>
      <SegmentedControl.Item value="list">List</SegmentedControl.Item>
      <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
      <SegmentedControl.Item value="calendar">Calendar</SegmentedControl.Item>
    </SegmentedControl.Root>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <SegmentedControl.Root
          key={size}
          size={size}
          aria-label={`View ${size}`}
          defaultValue="week"
        >
          <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
          <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
          <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
        </SegmentedControl.Root>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <SegmentedControl.Root aria-label="View" defaultValue="list">
      <SegmentedControl.Item value="list" icon={<IconBulletList />}>
        List
      </SegmentedControl.Item>
      <SegmentedControl.Item value="board" icon={<IconKanbanView />}>
        Board
      </SegmentedControl.Item>
    </SegmentedControl.Root>
  ),
};

export const FullWidth: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <SegmentedControl.Root aria-label="Scope" defaultValue="all" fullWidth>
      <SegmentedControl.Item value="all">All</SegmentedControl.Item>
      <SegmentedControl.Item value="mine">Mine</SegmentedControl.Item>
      <SegmentedControl.Item value="team">Team</SegmentedControl.Item>
    </SegmentedControl.Root>
  ),
};

export const DisabledOption: Story = {
  render: () => (
    <SegmentedControl.Root aria-label="View" defaultValue="list">
      <SegmentedControl.Item value="list">List</SegmentedControl.Item>
      <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
      <SegmentedControl.Item value="map" disabled>
        Map
      </SegmentedControl.Item>
    </SegmentedControl.Root>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState('list');
    return (
      <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
        <SegmentedControl.Root
          aria-label="View"
          value={value}
          onValueChange={setValue}
        >
          <SegmentedControl.Item value="list">List</SegmentedControl.Item>
          <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
        </SegmentedControl.Root>
        <span>Selected: {value}</span>
      </div>
    );
  },
};
