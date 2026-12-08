import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Divider } from './index';

const meta: Meta<typeof Divider> = {
  title: 'Components/Atoms/Divider',
  component: Divider,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A 1px line in the neutral border color that separates groups of content, horizontal or vertical, with an optional short label (`label`) at the start, center or end (`labelAlign`). Prefer spacing when the groups are already clear. A vertical Divider takes the height of its row. Use `decorative` when screen readers do not need it; a Divider with a label is always announced with its text.',
      },
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
  args: { orientation: 'horizontal', labelAlign: 'center' },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    labelAlign: {
      control: 'inline-radio',
      options: ['start', 'center', 'end'],
    },
    label: { control: 'text' },
  },
};
export default meta;
type Story = StoryObj<typeof Divider>;

export const Playground: Story = {};

export const WithLabel: Story = {
  name: 'Label (start · center ✦ · end)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Divider label="Today" labelAlign="start" />
      <Divider label="or" />
      <Divider label="Earlier" labelAlign="end" />
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div
      style={{ display: 'flex', alignItems: 'stretch', height: 120, gap: 24 }}
    >
      <span>Left</span>
      <Divider orientation="vertical" />
      <span>Middle</span>
      <Divider orientation="vertical" label="or" />
      <span>Right</span>
    </div>
  ),
};

export const InContext: Story = {
  name: 'Realistic usage',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <span>Sign in with your email</span>
      <Divider label="or" />
      <span>Continue with Google</span>
    </div>
  ),
};
