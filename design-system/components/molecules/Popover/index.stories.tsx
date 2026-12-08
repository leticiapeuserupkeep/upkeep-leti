import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../../atoms/Button';
import Popover from './index';

const meta: Meta<typeof Popover.Content> = {
  title: 'Components/Molecules/Popover',
  component: Popover.Content,
  parameters: {
    docs: {
      description: {
        component: [
          'A floating panel anchored to a trigger, for a small task or extra detail that should not leave the page (assign someone, quick edit). Headless Radix Popover: Esc and outside click close it, focus returns to the trigger, it flips at screen edges.',
          '',
          '- `Content size`: sm 240 · md 320 (default) · lg 400px.',
          '- Same surface as the Combobox, Select and Dropdown lists (panel color, 8px radius, elevation 5).',
          '- Optional `Header` (title, description, ×) and `Footer` (right-aligned actions); the body is yours.',
          '- `side` and `align` position it; default below, left-aligned.',
          '',
          '**Not for** a list of choices (Dropdown, Select) or a hover hint (Tooltip).',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    side: {
      control: 'inline-radio',
      options: ['top', 'right', 'bottom', 'left'],
    },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: 260, padding: 24 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Popover.Content>;

const Body = () => (
  <p style={{ margin: 0, fontSize: 14, lineHeight: '20px' }}>
    Choose who works on this order. Only people with the Technician role show
    up.
  </p>
);

export const Default: Story = {
  args: { size: 'md' },
  render: (args) => (
    <Popover.Root defaultOpen>
      <Popover.Trigger asChild>
        <Button variant="outline" intent="neutral">
          Assign
        </Button>
      </Popover.Trigger>
      <Popover.Content {...args}>
        <Popover.Header
          title="Assign technician"
          description="Pick one person"
          closable
          closeLabel="Close"
        />
        <Body />
        <Popover.Footer>
          <Popover.Close asChild>
            <Button variant="ghost" intent="neutral" size="sm">
              Cancel
            </Button>
          </Popover.Close>
          <Button size="sm">Save</Button>
        </Popover.Footer>
      </Popover.Content>
    </Popover.Root>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16 }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Popover.Root key={size}>
          <Popover.Trigger asChild>
            <Button variant="outline" intent="neutral">
              {size}
            </Button>
          </Popover.Trigger>
          <Popover.Content size={size}>
            <Popover.Header title={`Size ${size}`} />
            <Body />
          </Popover.Content>
        </Popover.Root>
      ))}
    </div>
  ),
};

export const BodyOnly: Story = {
  render: () => (
    <Popover.Root defaultOpen>
      <Popover.Trigger asChild>
        <Button variant="outline" intent="neutral">
          Details
        </Button>
      </Popover.Trigger>
      <Popover.Content size="sm">
        <Body />
      </Popover.Content>
    </Popover.Root>
  ),
};

export const Positions: Story = {
  decorators: [
    (Story) => (
      <div style={{ minHeight: 320, padding: 120 }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <Popover.Root defaultOpen>
      <Popover.Trigger asChild>
        <Button variant="outline" intent="neutral">
          Right, centered
        </Button>
      </Popover.Trigger>
      <Popover.Content size="sm" side="right" align="center">
        <Body />
      </Popover.Content>
    </Popover.Root>
  ),
};
