import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconCircleInfo } from 'design-system/icons/outlined';
import { Badge } from '../../atoms/Badge';
import { Text } from '../../atoms/Text';
import { Accordion } from './index';

const meta: Meta<typeof Accordion.Root> = {
  title: 'Components/Molecules/Accordion',
  component: Accordion.Root,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Groups content into sections that open and close. `Accordion.Root` (`type` single / multiple, `size` sm 40 · md 44 ✦ · lg 48, titles semibold 12 · 14 · 16px, 12px padding, 8px radius, `chevron` trailing ✦ (right) / leading) holds `Accordion.Item`s with a `title`, optional `icon` and `badge`. Headless Radix: Enter / Space toggle, arrows move between headers.',
      },
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div style={{ width: 440 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Accordion.Root>;

const body = (
  <Text variant="bodySm" color="subtle" as="p">
    Work orders, parts and vendors for this location are listed here.
  </Text>
);

export const Playground: Story = {
  render: () => (
    <Accordion.Root type="single" collapsible defaultValue="a">
      <Accordion.Item value="a" title="Details">
        {body}
      </Accordion.Item>
      <Accordion.Item value="b" title="History">
        {body}
      </Accordion.Item>
      <Accordion.Item value="c" title="Attachments">
        {body}
      </Accordion.Item>
    </Accordion.Root>
  ),
};

export const Sizes: Story = {
  name: 'Sizes (sm 40 · md 44 ✦ · lg 48, titles semibold 12 · 14 · 16px, 12px padding, 8px radius)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Accordion.Root key={size} type="single" collapsible size={size}>
          <Accordion.Item value="a" title={`Size ${size}`}>
            {body}
          </Accordion.Item>
        </Accordion.Root>
      ))}
    </div>
  ),
};

export const LeadingChevron: Story = {
  render: () => (
    <Accordion.Root
      type="single"
      collapsible
      chevron="leading"
      defaultValue="a"
    >
      <Accordion.Item value="a" title="Details">
        {body}
      </Accordion.Item>
      <Accordion.Item value="b" title="History">
        {body}
      </Accordion.Item>
    </Accordion.Root>
  ),
};

export const IconAndBadge: Story = {
  render: () => (
    <Accordion.Root type="single" collapsible defaultValue="a">
      <Accordion.Item
        value="a"
        title="Open issues"
        icon={<IconCircleInfo />}
        badge={<Badge intent="neutral">3</Badge>}
      >
        {body}
      </Accordion.Item>
      <Accordion.Item value="b" title="Closed" icon={<IconCircleInfo />}>
        {body}
      </Accordion.Item>
    </Accordion.Root>
  ),
};

export const WithActions: Story = {
  name: 'With one or two action buttons',
  render: () => (
    <Accordion.Root type="single" collapsible defaultValue="a">
      <Accordion.Item
        value="a"
        title="Open issues"
        icon={<IconCircleInfo />}
        badge={<Badge intent="neutral">3</Badge>}
        actions={[{ label: 'Review' }, { label: 'Dismiss' }]}
      >
        {body}
      </Accordion.Item>
      <Accordion.Item value="b" title="Closed" actions={[{ label: 'Reopen' }]}>
        {body}
      </Accordion.Item>
    </Accordion.Root>
  ),
};

export const Multiple: Story = {
  render: () => (
    <Accordion.Root type="multiple" defaultValue={['a', 'b']}>
      <Accordion.Item value="a" title="Details">
        {body}
      </Accordion.Item>
      <Accordion.Item value="b" title="History">
        {body}
      </Accordion.Item>
      <Accordion.Item value="c" title="Locked" disabled>
        {body}
      </Accordion.Item>
    </Accordion.Root>
  ),
};
