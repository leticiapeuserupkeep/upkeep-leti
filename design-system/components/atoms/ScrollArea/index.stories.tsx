import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '../Text';
import { ScrollArea } from './index';

const rows = Array.from({ length: 24 }, (_, i) => `Work order ${i + 1}`);

const meta: Meta<typeof ScrollArea> = {
  title: 'Components/Atoms/ScrollArea',
  component: ScrollArea,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A scrollable region with the DS scroll bar: a 4px neutral thumb (8px hit area) over nothing, darker on hover. Use it inside panels, lists and menus; the page keeps the native bar. `barVisibility` hover (default), auto or always; `orientation` vertical, horizontal or both. Give it a `maxHeight` (or a width) so the content can overflow. Radix ScrollArea.',
      },
    },
  },
  args: { orientation: 'vertical', barVisibility: 'hover', maxHeight: 200 },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal', 'both'],
    },
    barVisibility: {
      control: 'inline-radio',
      options: ['hover', 'auto', 'always'],
    },
  },
};
export default meta;
type Story = StoryObj<typeof ScrollArea>;

export const Playground: Story = {
  render: (args) => (
    <div
      style={{
        width: 260,
        border: '1px solid var(--color-border-neutral-rest)',
      }}
    >
      <ScrollArea {...args}>
        <div style={{ padding: 12, display: 'grid', gap: 8 }}>
          {rows.map((r) => (
            <Text key={r} variant="bodySm">
              {r}
            </Text>
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
};

export const AlwaysVisible: Story = {
  args: { barVisibility: 'always' },
  render: Playground.render,
};

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
    barVisibility: 'always',
    maxHeight: undefined,
  },
  render: (args) => (
    <div style={{ width: 260 }}>
      <ScrollArea {...args}>
        <div
          style={{
            display: 'flex',
            gap: 16,
            padding: '8px 0 16px',
            width: 640,
          }}
        >
          {rows.slice(0, 8).map((r) => (
            <Text key={r} variant="bodySm" style={{ whiteSpace: 'nowrap' }}>
              {r}
            </Text>
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
};
