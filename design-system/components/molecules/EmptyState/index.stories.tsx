import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconGauge } from 'design-system/icons/outlined';
import { EmptyState } from './index';

const meta: Meta<typeof EmptyState> = {
  title: 'Components/Molecules/EmptyState',
  component: EmptyState,
  parameters: {
    docs: {
      description: {
        component: [
          'What goes in a space that has nothing yet, or why a search found nothing, and what to do next. Soft icon tile, title, short description, actions side by side 8px apart: main CTA (solid), secondary (outline neutral) and a text-only action (ghost), each optional; help links. Fades up with the base motion.',
          '',
          '- `kind="empty"`: an invitation. Title names the space; the main action creates the first item.',
          '- `kind="no-results"`: say what to try (clear filters, change the search).',
          '- `size="sm"` inside cards, panels and table bodies.',
          '- While data loads show Skeletons, not an empty state.',
          '',
          '**Replaces:** `@atomic/organisms` EmptyState and NoResults.',
        ].join('\n'),
      },
    },
  },
  args: {
    icon: <IconGauge />,
    title: 'Add your first meter',
    description:
      'Meters track usage of assets and locations, and can trigger work orders when they pass a value.',
    primaryAction: { label: 'Create meter', onClick: () => {} },
    secondaryAction: { label: 'Import', onClick: () => {} },
    textAction: { label: 'Learn more', onClick: () => {} },
  },
};
export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Empty: Story = {};

export const NoResults: Story = {
  args: {
    kind: 'no-results',
    icon: undefined,
    title: 'No meters match',
    description: 'Try clearing the filters or searching for something else.',
    primaryAction: undefined,
    secondaryAction: { label: 'Clear filters', onClick: () => {} },
    textAction: undefined,
  },
};

export const WithHelpLinks: Story = {
  args: {
    footer: (
      <ul>
        <li>Go to Settings to configure your meter categories</li>
        <li>Learn more about meters and best practices</li>
      </ul>
    ),
  },
};

/** Inside a card or table body. */
export const Small: Story = {
  args: {
    size: 'sm',
    title: 'No parts on this work order',
    description: 'Add the parts used to keep stock and costs right.',
    primaryAction: { label: 'Add part', onClick: () => {} },
    secondaryAction: undefined,
    textAction: undefined,
  },
  decorators: [
    (Story) => (
      <div
        style={{
          border: '1px solid var(--color-border-neutral-base)',
          borderRadius: 12,
          maxWidth: 480,
        }}
      >
        <Story />
      </div>
    ),
  ],
};
