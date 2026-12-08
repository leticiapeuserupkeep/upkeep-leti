import React, { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Progress } from './index';

const meta: Meta<typeof Progress> = {
  title: 'Components/Atoms/Progress',
  component: Progress,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'How far a task has got. A flat accent fill on a soft track, 0 to 100, or sliding on its own when the amount is unknown (leave `value` out). Sizes sm 4 · md 6 · lg 8. Optional `label` and `showValue` (percentage) above the bar. Always give it a `label` or an `aria-label`. For a short wait without a bar use Spinner; for content that is loading use Skeleton.',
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
  args: { value: 60, size: 'md', label: 'Uploading photos', showValue: true },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
  },
};
export default meta;
type Story = StoryObj<typeof Progress>;

export const Playground: Story = {};

export const Sizes: Story = {
  name: 'Sizes (sm 4 · md 6 ✦ · lg 8)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Progress size="sm" value={60} aria-label="Small" />
      <Progress size="md" value={60} aria-label="Medium" />
      <Progress size="lg" value={60} aria-label="Large" />
    </div>
  ),
};

export const Values: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[0, 25, 50, 75, 100].map((v) => (
        <Progress key={v} value={v} aria-label={`${v} percent`} />
      ))}
    </div>
  ),
};

export const Indeterminate: Story = {
  name: 'Indeterminate (no value)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Progress label="Importing work orders" />
      <Progress size="sm" aria-label="Importing" />
    </div>
  ),
};

export const WithLabel: Story = {
  name: 'Label and percentage',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Progress label="Uploading photos" value={42} showValue />
      <Progress label="Syncing assets" value={80} />
      <Progress value={30} showValue aria-label="Storage used" />
    </div>
  ),
};

/** The fill moves with a soft transition as the value changes. */
export const Live: Story = {
  render: () => {
    const Demo = () => {
      const [value, setValue] = useState(0);
      useEffect(() => {
        const id = setInterval(
          () => setValue((v) => (v >= 100 ? 0 : v + 10)),
          900,
        );
        return () => clearInterval(id);
      }, []);
      return <Progress label="Exporting report" value={value} showValue />;
    };
    return <Demo />;
  },
};
