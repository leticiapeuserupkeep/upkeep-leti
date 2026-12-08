import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Banner } from './index';
import { BANNER_INTENTS } from './constants';

const meta: Meta<typeof Banner> = {
  title: 'Components/Molecules/Banner',
  component: Banner,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A full-width message for a page or section. `intent` accent ✦ / accentStrong (solid blue) / neutral (gray) / success / warning / onHold / error: soft status surface (no border), default-color text and a 16px status icon in a tinted 40px tile (like Alert). Optional `secondaryAction` (text) and `primaryAction` (outlined) on the right, and a close (`dismissible` + `onDismiss`). Errors are announced right away. For a note inside content use Alert; for a message that disappears use Toast.',
      },
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div style={{ width: 720 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    intent: 'accent',
    title: 'Scheduled maintenance',
    children: 'UpKeep will be unavailable on Sunday from 2 to 3 AM.',
  },
  argTypes: {
    intent: { control: 'select', options: BANNER_INTENTS },
  },
};
export default meta;
type Story = StoryObj<typeof Banner>;

export const Playground: Story = {};

export const Intents: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {BANNER_INTENTS.map((intent) => (
        <Banner key={intent} intent={intent} title={`Banner ${intent}`}>
          Descriptive text for this message.
        </Banner>
      ))}
    </div>
  ),
};

export const WithActions: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Banner
        intent="warning"
        title="Parts running low"
        primaryAction={{ label: 'Reorder' }}
        secondaryAction={{ label: 'Later' }}
        dismissible
        onDismiss={() => {}}
      >
        Three parts are under their minimum quantity.
      </Banner>
      <Banner
        intent="error"
        title="Sync failed"
        primaryAction={{ label: 'Retry' }}
        dismissible
        onDismiss={() => {}}
      >
        We could not reach the server.
      </Banner>
    </div>
  ),
};

export const TitleOnly: Story = {
  render: () => <Banner intent="success" title="Changes saved" />,
};
