import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconTag } from 'design-system/icons/outlined';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import Avatar from '../Avatar';
import Chip from './index';

const meta: Meta<typeof Chip> = {
  title: 'Components/Atoms/Chip',
  component: Chip,
  parameters: {
    docs: {
      description: {
        component: [
          'A compact pill for a value the user picked, tagged or can toggle: a tag on a record, an assigned person, a chosen option.',
          '',
          '- Light gray pill, no border. `onClick` makes it a toggle button (`aria-pressed`); `selected` turns it soft blue.',
          '- `onRemove` + `removeLabel` adds a × button.',
          '- `size`: the Badge scale: xs 20 · sm 24 · md 32 (default) · lg 40 · xl 48. Long labels truncate.',
          '- Optional `leadingIcon` (icon, dot or avatar) and `trailingIcon`; icons go from 10px (xs) to 20px (xl).',
          '',
          '**Not for** status or counts (Badge) or list filters that open a menu (FilterChip).',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
  },
};
export default meta;
type Story = StoryObj<typeof Chip>;

export const Default: Story = { args: { children: 'Plumbing', size: 'md' } };

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <Chip>Plain</Chip>
      <Chip onClick={() => {}}>Toggle</Chip>
      <Chip onClick={() => {}} selected>
        Selected
      </Chip>
      <Chip onRemove={() => {}} removeLabel="Remove">
        Removable
      </Chip>
      <Chip disabled onRemove={() => {}} removeLabel="Remove">
        Disabled
      </Chip>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        flexWrap: 'wrap',
      }}
    >
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <Chip
          key={size}
          size={size}
          leadingIcon={<IconTag />}
          onRemove={() => {}}
          removeLabel={`Remove ${size}`}
        >
          {size}
        </Chip>
      ))}
    </div>
  ),
};

export const WithLeading: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12 }}>
      <Chip leadingIcon={<IconTag />}>Preventive</Chip>
      <Chip trailingIcon={<IconChevronDownSmall />}>Status</Chip>
      <Chip
        leadingIcon={<Avatar name="Ana Lopez" size="xs" />}
        onRemove={() => {}}
        removeLabel="Remove Ana"
      >
        Ana Lopez
      </Chip>
    </div>
  ),
};

export const RemovableList: Story = {
  render: () => {
    const [tags, setTags] = useState(['Plumbing', 'HVAC', 'Electrical']);
    return (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {tags.map((t) => (
          <Chip
            key={t}
            onRemove={() => setTags(tags.filter((x) => x !== t))}
            removeLabel={`Remove ${t}`}
          >
            {t}
          </Chip>
        ))}
      </div>
    );
  },
};

export const Truncated: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 160 }}>
        <Story />
      </div>
    ),
  ],
  args: { children: 'A very long tag name that does not fit' },
};
