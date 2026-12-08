import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../../atoms/Button';
import Alert from './index';
import { ALERT_VARIANTS } from './constants';

const meta: Meta<typeof Alert> = {
  title: 'Components/Molecules/Alert',
  component: Alert,
  parameters: {
    docs: {
      description: {
        component: [
          'A message that stays in the page, next to what it is about: a note, a confirmation, something to watch or a problem.',
          '',
          '- `variant`: info (blue) · success · warning · error. Soft status surface, status border and icon, flat (no shadow).',
          '- Optional `title` (semibold) and text; optional close with `dismissible` + `onDismiss`.',
          '- Errors are announced right away (`role="alert"`); the rest politely.',
          '',
          '**Not for** a short message that disappears by itself (Toast) or a decision that blocks the screen (Dialog).',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ALERT_VARIANTS },
    dismissible: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 400 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  args: {
    variant: 'info',
    title: 'Info alert title',
    children: 'Additional context about the alert for the user.',
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {ALERT_VARIANTS.map((variant) => (
        <Alert key={variant} variant={variant} title={`${variant} title`}>
          Additional context about the alert for the user.
        </Alert>
      ))}
    </div>
  ),
};

export const Dismissible: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return open ? (
      <Alert
        variant="warning"
        title="Parts running low"
        dismissible
        onDismiss={() => setOpen(false)}
      >
        Three parts are under their minimum quantity.
      </Alert>
    ) : (
      <Button variant="outline" intent="neutral" onClick={() => setOpen(true)}>
        Show again
      </Button>
    );
  },
};

export const TextOnly: Story = {
  args: { variant: 'error', children: 'We could not save your changes.' },
};
