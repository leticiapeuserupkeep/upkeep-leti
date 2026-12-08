import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Slider } from './index';

const meta: Meta<typeof Slider> = {
  title: 'Components/Atoms/Slider',
  component: Slider,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Picks a number, or a from–to range, on a scale. Pass one value for a single thumb or two for a range. Horizontal or vertical; sizes sm 6 · md 8 · lg 12 (track). Best for approximate or continuous values; when the exact number matters, pair it with an Input. Give it an `aria-label`.',
      },
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: { 'aria-label': 'Budget', defaultValue: [40], size: 'md' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    disabled: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof Slider>;

export const Playground: Story = {};

export const Sizes: Story = {
  name: 'Sizes (sm 6 · md 8 ✦ · lg 12)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Slider size="sm" aria-label="Small" defaultValue={[50]} />
      <Slider size="md" aria-label="Medium" defaultValue={[50]} />
      <Slider size="lg" aria-label="Large" defaultValue={[50]} />
    </div>
  ),
};

export const Range: Story = {
  render: () => <Slider aria-label="Price" defaultValue={[20, 80]} />,
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 32, height: 180 }}>
      <Slider orientation="vertical" aria-label="Volume" defaultValue={[30]} />
      <Slider
        orientation="vertical"
        aria-label="Range"
        defaultValue={[20, 70]}
      />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Slider disabled aria-label="Single" defaultValue={[50]} />
      <Slider disabled aria-label="Range" defaultValue={[20, 70]} />
    </div>
  ),
};

export const WithValue: Story = {
  name: 'With value readout',
  render: () => {
    const [value, setValue] = useState([40]);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 14 }}>Budget: ${value[0] * 100}</div>
        <Slider aria-label="Budget" value={value} onValueChange={setValue} />
      </div>
    );
  },
};
