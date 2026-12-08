import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconCircleCheck } from 'design-system/icons/filled';
import { IconClock } from 'design-system/icons/outlined';
import { IconTag } from 'design-system/icons/outlined';
import { Badge, BadgeDot } from './index';
import { Button } from '../Button';
import { BADGE_INTENTS, BADGE_SIZES, BADGE_STYLES } from './constants';
import type { BadgeSize } from './types';

const FIGMA_URL =
  'https://www.figma.com/design/5JtLxTEzJmRYyB1Hj2RJKE/UpKeep-%E2%80%A2-Web-Kit?node-id=12-2429';

const meta: Meta<typeof Badge> = {
  title: 'Components/Atoms/Badge',
  component: Badge,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Compact, non-interactive label for **status, priority or counts**. Matches the Figma Web Kit',
          `[Badge component set](${FIGMA_URL}) 1:1: Style (\`variant\`) × Size × Intent.`,
          '',
          '**Replaces:** `components/Badge`, `@atomic/atoms/Badge`, `NumberBadge`, `PriorityBadge`, `StatusLabel`,',
          '`core-components/Tag`, `core-components/Chip`, `@atomic/TagPill`, `@atomic/WorkOrderStatusBadge` and direct `@radix-ui/themes` `Badge`.',
          'For work order status and priority use the `StatusBadge` preset.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: BADGE_STYLES },
    intent: { control: 'inline-radio', options: BADGE_INTENTS },
    size: { control: 'inline-radio', options: BADGE_SIZES },
    leadingIcon: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const label: React.CSSProperties = {
  fontSize: 'var(--text-font-size-xs)',
  color: 'var(--color-text-muted)',
  fontWeight: 'var(--font-weight-medium)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};
const grid = (cols: number): React.CSSProperties => ({
  display: 'grid',
  gridTemplateColumns: `90px repeat(${cols}, max-content)`,
  gap: 'var(--space-sm) var(--space-lg)',
  alignItems: 'center',
  justifyItems: 'start', // show each component at its own width, not stretched
});

/** Change every prop from the Controls panel. */
export const Playground: Story = {
  args: { children: 'Badge', variant: 'soft', intent: 'base', size: 'sm' },
};

/** Every Style × Intent at one size, as in the Figma master component. */
export const AllVariants: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2xl)',
      }}
    >
      {BADGE_SIZES.map((size) => (
        <div key={size}>
          <div style={{ ...label, marginBottom: 'var(--space-sm)' }}>
            Size: {size}
          </div>
          <div style={grid(BADGE_INTENTS.length)}>
            <span />
            {BADGE_INTENTS.map((i) => (
              <span key={i} style={label}>
                {i}
              </span>
            ))}
            {BADGE_STYLES.map((s) => (
              <React.Fragment key={s}>
                <span style={label}>{s}</span>
                {BADGE_INTENTS.map((i) => (
                  <span key={i}>
                    <Badge variant={s} intent={i} size={size}>
                      {cap(i)}
                    </Badge>
                  </span>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

/**
 * Shared control size scale: the same size name is the same height in every
 * component (xs 20 · sm 24 · md 32 · lg 40 · xl 48), so a Badge and a Button of the
 * same size line up in a header or toolbar.
 */
export const SizeScale: Story = {
  render: () => {
    const rows: Array<[BadgeSize, 'sm' | 'md' | 'lg' | null, string]> = [
      ['xs', null, '20px'],
      ['sm', 'sm', '24px'],
      ['md', 'md', '32px'],
      ['lg', 'lg', '40px'],
      ['xl', null, '48px'],
    ];
    return (
      <div style={grid(3)}>
        <span style={label}>size</span>
        <span style={label}>Badge</span>
        <span style={label}>Button (same height)</span>
        <span style={label}>height</span>
        {rows.map(([size, buttonSize, px]) => (
          <React.Fragment key={size}>
            <span style={label}>{size}</span>
            <Badge
              size={size}
              intent="success"
              leadingIcon={<IconCircleCheck />}
            >
              Complete
            </Badge>
            {buttonSize ? (
              <Button size={buttonSize} variant="soft">
                Action
              </Button>
            ) : (
              <span style={label}>—</span>
            )}
            <span style={label}>{px}</span>
          </React.Fragment>
        ))}
      </div>
    );
  },
};

/** A leading icon sits before the label and takes the label's color. */
export const WithIcon: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        gap: 'var(--space-sm)',
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      {BADGE_SIZES.map((size) => (
        <Badge
          key={size}
          size={size}
          intent="success"
          leadingIcon={<IconCircleCheck />}
        >
          Complete
        </Badge>
      ))}
      <Badge intent="warning" variant="surface" leadingIcon={<IconClock />}>
        Due soon
      </Badge>
      <Badge intent="neutral" variant="outline" leadingIcon={<IconTag />}>
        HVAC
      </Badge>
    </div>
  ),
};

/**
 * DS rule: long labels truncate with an ellipsis, and **hovering a truncated
 * badge shows the full text in a tooltip**. Labels that fit show no tooltip.
 */
export const Truncation: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-sm)',
        alignItems: 'flex-start',
      }}
    >
      <div
        style={{
          width: 140,
          border: '1px dashed var(--color-border-neutral-rest)',
          padding: 'var(--space-xs)',
        }}
      >
        <Badge intent="neutral">Mechanical room, building 4</Badge>
      </div>
      <div
        style={{
          width: 140,
          border: '1px dashed var(--color-border-neutral-rest)',
          padding: 'var(--space-xs)',
        }}
      >
        <Badge intent="success">Active</Badge>
      </div>
      <span
        style={{
          fontSize: 'var(--text-font-size-xs)',
          color: 'var(--color-text-muted)',
        }}
      >
        Hover the first badge: the tooltip shows the full text. The second fits,
        so it has none.
      </span>
    </div>
  ),
};

/** Dots mark state without text: unread, online, has-alerts. */
export const Dot: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-sm)',
      }}
    >
      {(['sm', 'md'] as const).map((size) => (
        <div
          key={size}
          style={{
            display: 'flex',
            gap: 'var(--space-md)',
            alignItems: 'center',
          }}
        >
          <span style={{ ...label, width: 60 }}>{size}</span>
          {BADGE_INTENTS.map((i) => (
            <BadgeDot key={i} intent={i} size={size} label={i} />
          ))}
        </div>
      ))}
      <div
        style={{
          display: 'flex',
          gap: 'var(--space-xs)',
          alignItems: 'center',
          fontSize: 'var(--text-font-size-sm)',
        }}
      >
        <BadgeDot intent="success" /> Online
      </div>
    </div>
  ),
};

/** How to choose a badge. */
export const Usage: Story = {
  render: () => {
    const row: React.CSSProperties = {
      display: 'flex',
      gap: 'var(--space-xs)',
      alignItems: 'center',
      flexWrap: 'wrap',
    };
    const box = (ok: boolean): React.CSSProperties => ({
      border: `1px solid var(--color-border-${ok ? 'success' : 'error'}-rest)`,
      borderRadius: 'var(--radius-xs)',
      padding: 'var(--space-md)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-xs)',
      fontSize: 'var(--text-font-size-sm)',
    });
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 'var(--space-md)',
        }}
      >
        <div style={box(true)}>
          <strong>Do: use soft for lists and tables</strong>
          <div style={row}>
            <Badge intent="success">Active</Badge>
            <Badge intent="neutral">Draft</Badge>
          </div>
          Soft is the default. It stays readable without competing with the
          content.
        </div>
        <div style={box(false)}>
          <strong>Don’t: use solid for every row</strong>
          <div style={row}>
            <Badge variant="solid" intent="success">
              Active
            </Badge>
            <Badge variant="solid" intent="neutral">
              Draft
            </Badge>
          </div>
          Save solid for the one thing that needs attention, like “Overdue”.
        </div>
        <div style={box(true)}>
          <strong>Do: let the intent carry meaning</strong>
          <div style={row}>
            <Badge intent="danger">Overdue</Badge>
            <Badge intent="warning">Due soon</Badge>
          </div>
          Danger, warning and success always mean the same thing across modules.
        </div>
        <div style={box(false)}>
          <strong>Don’t: make a badge clickable</strong>
          <div style={row}>
            <Badge intent="base">Filter: HVAC ✕</Badge>
          </div>
          Badges are labels. For removable filters use a Chip; for actions use a
          Button.
        </div>
      </div>
    );
  },
};
