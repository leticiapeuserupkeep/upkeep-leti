import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Callout } from './index';
import { CALLOUT_EMPHASES } from './constants';

const meta: Meta<typeof Callout> = {
  title: 'Components/Molecules/Callout',
  component: Callout,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A short highlighted message with an icon: a tip, a heads-up, a result. One line, no title, no actions. `emphasis` base ✦ (blue) / neutral / success / caution / danger; `size` md ✦ (12px padding, 12px radius, 40px icon tile) / sm (8px, 8px, 32px tile). Optional close with `dismissible` + `onDismiss`. For a longer message with a title use Alert; for a page-wide one with buttons use Banner.',
      },
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div style={{ width: 420 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    emphasis: 'base',
    size: 'md',
    children: 'Photos over 10 MB are resized.',
  },
  argTypes: {
    emphasis: { control: 'select', options: CALLOUT_EMPHASES },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
};
export default meta;
type Story = StoryObj<typeof Callout>;

export const Playground: Story = {};

export const Emphasis: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {CALLOUT_EMPHASES.map((emphasis) => (
        <Callout key={emphasis} emphasis={emphasis}>
          {`Callout ${emphasis}`}
        </Callout>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  name: 'Sizes (md ✦ · sm)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Callout size="md">Medium callout</Callout>
      <Callout size="sm">Small callout</Callout>
    </div>
  ),
};

export const Dismissible: Story = {
  render: () => (
    <Callout emphasis="caution" dismissible onDismiss={() => {}}>
      Photos over 10 MB are resized.
    </Callout>
  ),
};
