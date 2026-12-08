import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Spinner } from './index';
import { Button } from '../Button';

const meta: Meta<typeof Spinner> = {
  title: 'Components/Atoms/Spinner',
  component: Spinner,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Something is loading and we cannot say how long. An arc with a fading tail, in the current text color. Sizes sm 12 · md 16 · lg 20. Pass `label` when it stands alone so screen readers hear what loads. Under reduced motion it turns slower, never stops. **Only for small things** (a Button `loading`, an inline action, a small area). Loading content always shows Skeletons (DS rule 14).',
      },
    },
  },
  args: { size: 'md', label: 'Loading' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
};
export default meta;
type Story = StoryObj<typeof Spinner>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <Spinner size="sm" label="Loading" />
      <Spinner size="md" label="Loading" />
      <Spinner size="lg" label="Loading" />
    </div>
  ),
};

/** Small things only: an inline status and buttons. It takes the text color. */
export const InContext: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <span
        style={{
          display: 'inline-flex',
          gap: 8,
          alignItems: 'center',
          color: 'var(--color-text-muted)',
          fontSize: 14,
        }}
      >
        <Spinner /> Syncing…
      </span>
      <Button loading>Saving</Button>
      <Button variant="outline" intent="neutral" loading>
        Exporting
      </Button>
    </div>
  ),
};
