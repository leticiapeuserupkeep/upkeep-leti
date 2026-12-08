import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconTrashCan } from 'design-system/icons/outlined';
import { Tooltip, TooltipGroup } from './index';
import { Button, IconButton } from '../Button';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Atoms/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'Short label on hover and keyboard focus: dark (Figma Base) or light on dark surfaces (Figma Opposite), 12px medium, radius 8, arrow, max 240px. Opens after 200ms sliding out of its side (base motion), closes faster.',
          '',
          '- `IconButton` shows its `aria-label` as a tooltip automatically (`tooltip={false}` turns it off).',
          '- Cut-off text uses `TruncationTooltip`, built on this.',
          '- Never put actions or must-read information in a tooltip: touch users cannot open it.',
          '',
          '**Replaces:** `components/Tooltip`, `@atomic` tooltips and Radix Themes `Tooltip`.',
        ].join('\n'),
      },
    },
  },
  args: {
    content: 'Delete checklist',
    side: 'top',
    tone: 'dark',
    defaultOpen: true,
  },
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['top', 'right', 'bottom', 'left'],
    },
    tone: { control: 'inline-radio', options: ['dark', 'light'] },
  },
  render: (args) => (
    <div style={{ padding: 60 }}>
      <Tooltip {...args}>
        <Button variant="outline" intent="neutral">
          Hover me
        </Button>
      </Tooltip>
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Playground: Story = {};

export const Sides: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, auto)',
        gap: 80,
        padding: 80,
      }}
    >
      {(['top', 'right', 'bottom', 'left'] as const).map((s) => (
        <Tooltip key={s} content={`On the ${s}`} side={s} defaultOpen>
          <Button variant="outline" intent="neutral">
            {s}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

export const Light: Story = {
  render: () => (
    <div
      style={{
        padding: 60,
        background: 'var(--color-surface-neutral-contrast-dark)',
        borderRadius: 12,
      }}
    >
      <Tooltip content="On dark surfaces" tone="light" defaultOpen>
        <Button>Hover me</Button>
      </Tooltip>
    </div>
  ),
};

/** IconButton: its aria-label is the tooltip. */
export const OnIconButton: Story = {
  render: () => (
    <div style={{ padding: 60 }}>
      <IconButton
        aria-label="Delete checklist"
        variant="outline"
        intent="neutral"
        icon={<IconTrashCan />}
      />
    </div>
  ),
};

export const LongText: Story = {
  args: {
    content:
      'Rooftop unit 3 · Building 4 › Roof › North wing › Mechanical enclosure B',
  },
};

const PARAGRAPH =
  'Replace the belt on rooftop unit 3, then check the motor bearings, lubricate the fan shaft, inspect the filters, record the vibration readings, update the checklist, notify the building manager when finished and attach photos of the old belt so the warranty claim can be filed with the vendor before the end of the month.';

/** A very long text wraps at 240px and is cut with "…" after 6 lines. */
export const LongParagraph: Story = {
  name: 'Long text (cut after 6 lines)',
  args: { content: PARAGRAPH },
  render: (args) => (
    <div style={{ padding: '160px 60px 60px' }}>
      <Tooltip {...args}>
        <Button variant="outline" intent="neutral">
          Hover me
        </Button>
      </Tooltip>
    </div>
  ),
};

/**
 * Rows of a scrolling list. They share one provider (`TooltipGroup`): the
 * first row waits 200ms, moving to the next row right after opens it at once.
 * Scrolling closes the open tooltip.
 */
export const ScrollingList: Story = {
  name: 'List that scrolls (TooltipGroup)',
  args: { defaultOpen: false },
  render: () => (
    <TooltipGroup>
      <div
        style={{
          width: 280,
          height: 220,
          overflowY: 'auto',
          border: '1px solid var(--color-border-neutral-base)',
          borderRadius: 8,
        }}
      >
        {Array.from({ length: 30 }, (_, i) => (
          <div key={i} style={{ padding: '4px 8px' }}>
            <Tooltip
              content={`Work order ${i + 1}: replace the belt`}
              side="right"
            >
              <Button variant="ghost" intent="neutral" size="sm">
                WO {i + 1}
              </Button>
            </Tooltip>
          </div>
        ))}
      </div>
    </TooltipGroup>
  ),
};
