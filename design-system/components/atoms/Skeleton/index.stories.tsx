import React, { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from './index';

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Atoms/Skeleton',
  component: Skeleton,
  parameters: {
    docs: {
      description: {
        component:
          '**The default loading state** (DS rule 14): tables, lists, cards, panels and pages load with Skeletons, never a spinner. Gray shapes where content is about to appear, in its size, so the page does not jump (Figma skeleton: neutral soft, radius 4, soft pulse). Text lines, blocks and circles. Wrap content with `loading` to swap it in. No pulse under reduced motion.',
      },
    },
  },
  args: { lines: 3 },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Text: Story = {};

/** A list row: avatar, two lines. */
export const ListRow: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Skeleton shape="circle" width={32} height={32} />
      <div style={{ flex: 1 }}>
        <Skeleton lines={2} height={12} />
      </div>
    </div>
  ),
};

export const Block: Story = { args: { shape: 'block', height: 120 } };

/** Swaps in the content when loading ends. */
export const SwapIn: Story = {
  render: function Render() {
    const [loading, setLoading] = useState(true);
    useEffect(() => {
      const t = setInterval(() => setLoading((l) => !l), 2000);
      return () => clearInterval(t);
    }, []);
    return (
      <div aria-busy={loading} style={{ fontSize: 14, lineHeight: '20px' }}>
        <Skeleton loading={loading} lines={2}>
          <p style={{ margin: 0 }}>
            Rooftop unit 3 · Building 4 › Roof › North wing. Last inspected 3
            days ago.
          </p>
        </Skeleton>
      </div>
    );
  },
};
