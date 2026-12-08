import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '../Text';
import { Link } from './index';

const meta: Meta<typeof Link> = {
  title: 'Components/Atoms/Link',
  component: Link,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A text link that goes somewhere: another page, an external site, a file. It takes the size of the text around it, so it can sit inside a sentence. Underlined on hover (`underline` keeps it always on). `external` opens a new tab with a safe `rel` and an arrow. For an action on the page use Button; with a router, wrap its link with `asChild`.',
      },
    },
  },
  args: { href: '#', children: 'Asset list', intent: 'accent' },
  argTypes: {
    intent: { control: 'inline-radio', options: ['accent', 'neutral'] },
  },
};
export default meta;
type Story = StoryObj<typeof Link>;

export const Playground: Story = {};

export const Intents: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24 }}>
      <Link href="#" intent="accent">
        Accent
      </Link>
      <Link href="#" intent="neutral">
        Neutral
      </Link>
    </div>
  ),
};

export const InsideText: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <Text variant="bodySm">
        Three parts are under their minimum. See the{' '}
        <Link href="#" underline>
          parts list
        </Link>{' '}
        or read the{' '}
        <Link href="#" external>
          reorder guide
        </Link>
        .
      </Text>
    </div>
  ),
};

export const External: Story = {
  args: { external: true, children: 'Help center' },
};

export const Disabled: Story = {
  args: { 'aria-disabled': true, children: 'Not available' },
};
