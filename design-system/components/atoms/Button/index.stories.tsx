import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconStar } from 'design-system/icons/outlined';
import { IconChevronRight } from 'design-system/icons/outlined';
import { IconPencil } from 'design-system/icons/outlined';
import { Button, IconButton } from './index';
import type { ButtonIntent, ButtonVariant, ButtonSize } from './types';

const meta: Meta<typeof Button> = {
  title: 'Components/Atoms/Button',
  component: Button,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Button>;

// Style × Intent (same vocabulary as Badge).
const ALL_VARIANTS: ButtonVariant[] = ['solid', 'soft', 'outline', 'ghost'];
const ALL_INTENTS: ButtonIntent[] = ['base', 'neutral', 'danger'];

// Shared control size scale (xs 20 · sm 24 · md 32 · lg 40 · xl 48).
const ALL_SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-sm)',
  flexWrap: 'wrap',
};

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-lg)',
};

const labelStyle: React.CSSProperties = {
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontSize: 'var(--text-font-size-xs)',
  color: 'var(--color-text-muted)',
  fontWeight: 'var(--font-weight-medium)',
  paddingBottom: 'var(--space-2xs)',
  borderBottom: '1px solid var(--color-border-neutral-base)',
  marginBottom: 'var(--space-xs)',
};

const ICON_OPTIONS: Record<string, React.ReactNode | undefined> = {
  None: undefined,
  Star: <IconStar />,
  ChevronRight: <IconChevronRight />,
  Pencil: <IconPencil />,
};

const ICON_OPTION_KEYS = Object.keys(ICON_OPTIONS);

/* ---------- Playground ---------- */

export const Playground: Story = {
  argTypes: {
    variant: { control: 'inline-radio', options: ALL_VARIANTS },
    intent: { control: 'inline-radio', options: ALL_INTENTS },
    size: { control: 'select', options: ALL_SIZES },
    disabled: { control: 'boolean' },
    children: { control: 'text' },
    leadingIcon: {
      control: 'select',
      options: ICON_OPTION_KEYS,
      mapping: ICON_OPTIONS,
    },
    trailingIcon: {
      control: 'select',
      options: ICON_OPTION_KEYS,
      mapping: ICON_OPTIONS,
    },
  },
  args: {
    variant: 'solid',
    size: 'md',
    disabled: false,
    children: 'Button',
    leadingIcon: 'None',
    trailingIcon: 'None',
  },
};

/* ---------- All Variants ---------- */

/**
 * Every Style × Intent at md, with its disabled state.
 */
export const AllVariants: Story = {
  name: 'All Variants',
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `90px repeat(${ALL_INTENTS.length}, max-content)`,
        gap: 'var(--space-md) var(--space-2xl)',
        alignItems: 'center',
        justifyItems: 'start',
      }}
    >
      <span />
      {ALL_INTENTS.map((intent) => (
        <span key={intent} style={labelStyle}>
          {intent}
        </span>
      ))}
      {ALL_VARIANTS.map((variant) => (
        <React.Fragment key={variant}>
          <span style={labelStyle}>{variant}</span>
          {ALL_INTENTS.map((intent) => (
            <div key={intent} style={rowStyle}>
              <Button variant={variant} intent={intent}>
                Button
              </Button>
              <Button variant={variant} intent={intent} disabled>
                Disabled
              </Button>
            </div>
          ))}
        </React.Fragment>
      ))}
    </div>
  ),
};

/* ---------- Size Comparison ---------- */

export const SizeComparison: Story = {
  name: 'Size Comparison',
  render: () => (
    <div style={sectionStyle}>
      {ALL_SIZES.map((size) => (
        <div key={size}>
          <div style={labelStyle}>{capitalize(size)}</div>
          <div style={rowStyle}>
            {ALL_VARIANTS.map((variant) => (
              <Button key={variant} variant={variant} size={size}>
                Button
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

/* ---------- State Showcase ---------- */

export const StateShowcase: Story = {
  name: 'States (Rest, Disabled)',
  render: () => (
    <div style={sectionStyle}>
      {ALL_VARIANTS.map((variant) => (
        <div key={variant}>
          <div style={labelStyle}>{capitalize(variant)}</div>
          <div style={rowStyle}>
            {ALL_SIZES.map((size) => (
              <React.Fragment key={size}>
                <Button variant={variant} size={size}>
                  {capitalize(size)}
                </Button>
                <Button variant={variant} size={size} disabled>
                  {capitalize(size)}
                </Button>
              </React.Fragment>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

/* ---------- With Icons ---------- */

export const WithBadge: Story = {
  name: 'With Badge',
  render: () => (
    <div style={rowStyle}>
      <Button badge="3">Inbox</Button>
      <Button variant="outline" intent="neutral" badge="3" badgeTone="accent">
        Blue soft
      </Button>
      <Button variant="outline" intent="neutral" badge="3" badgeTone="dark">
        Dark
      </Button>
      <Button variant="soft" badge="12" trailingIcon={<IconChevronRight />}>
        Filters
      </Button>
      <Button variant="outline" intent="neutral" badge="99+">
        Notifications
      </Button>
      <Button variant="ghost" intent="danger" badge="2">
        Errors
      </Button>
    </div>
  ),
};

export const WithIcons: Story = {
  name: 'With Icons',
  render: () => (
    <div style={sectionStyle}>
      <div>
        <div style={labelStyle}>Leading icon</div>
        <div style={rowStyle}>
          {ALL_SIZES.map((size) => (
            <Button
              key={size}
              variant="solid"
              size={size}
              leadingIcon={<IconStar />}
            >
              Add item
            </Button>
          ))}
        </div>
      </div>

      <div>
        <div style={labelStyle}>Trailing icon</div>
        <div style={rowStyle}>
          {ALL_SIZES.map((size) => (
            <Button
              key={size}
              variant="outline"
              size={size}
              trailingIcon={<IconChevronRight />}
            >
              Continue
            </Button>
          ))}
        </div>
      </div>

      <div>
        <div style={labelStyle}>Both icons</div>
        <div style={rowStyle}>
          {ALL_SIZES.map((size) => (
            <Button
              key={size}
              variant="soft"
              size={size}
              leadingIcon={<IconStar />}
              trailingIcon={<IconChevronRight />}
            >
              Favorite
            </Button>
          ))}
        </div>
      </div>

      <div>
        <div style={labelStyle}>Icons across variants</div>
        <div style={rowStyle}>
          {ALL_VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} leadingIcon={<IconStar />}>
              {capitalize(variant)}
            </Button>
          ))}
        </div>
      </div>
    </div>
  ),
};

/* ---------- IconButton Grid ---------- */

export const IconButtonGrid: Story = {
  name: 'IconButton',
  render: () => (
    <div style={sectionStyle}>
      {ALL_SIZES.map((size) => (
        <div key={size}>
          <div style={labelStyle}>{capitalize(size)}</div>
          <div style={rowStyle}>
            {ALL_VARIANTS.map((variant) => (
              <React.Fragment key={variant}>
                <IconButton
                  variant={variant}
                  size={size}
                  icon={<IconPencil />}
                  aria-label={`${variant} action`}
                />
                <IconButton
                  variant={variant}
                  size={size}
                  icon={<IconPencil />}
                  aria-label={`${variant} action disabled`}
                  disabled
                />
              </React.Fragment>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

/* ---------- IconButton Variants ---------- */

export const IconButtonVariants: Story = {
  name: 'IconButton Variants',
  render: () => (
    <div style={sectionStyle}>
      {ALL_VARIANTS.map((variant) => (
        <div key={variant}>
          <div style={labelStyle}>{capitalize(variant)}</div>
          <div style={rowStyle}>
            {ALL_SIZES.map((size) => (
              <IconButton
                key={size}
                variant={variant}
                size={size}
                icon={<IconStar />}
                aria-label={`${variant} ${size} star`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

/* ---------- Click Action ---------- */

export const ClickAction: Story = {
  name: 'Click Action (Counter)',
  render: () => {
    const [count, setCount] = React.useState(0);
    return (
      <div style={sectionStyle}>
        <div>
          <div style={labelStyle}>Click counter</div>
          <div style={{ ...rowStyle, alignItems: 'center' }}>
            <Button variant="solid" onClick={() => setCount((c) => c + 1)}>
              Clicked {count} {count === 1 ? 'time' : 'times'}
            </Button>
            <Button variant="outline" onClick={() => setCount(0)}>
              Reset
            </Button>
          </div>
        </div>
      </div>
    );
  },
};

/** `loading` swaps the leading icon for a spinner, marks the button busy and disables it. */
export const Loading: Story = {
  render: () => (
    <div style={rowStyle}>
      {ALL_SIZES.map((size) => (
        <Button key={size} size={size} loading>
          Saving
        </Button>
      ))}
      <Button variant="soft" loading>
        Uploading
      </Button>
    </div>
  ),
};

/**
 * DS rule: a label that does not fit truncates with an ellipsis, and hovering
 * or focusing the button shows the full text in a tooltip.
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
          width: 160,
          border: '1px dashed var(--color-border-neutral-rest)',
          padding: 'var(--space-xs)',
        }}
      >
        <Button variant="soft" style={{ maxWidth: '100%' }}>
          Assign to maintenance team
        </Button>
      </div>
      <span
        style={{
          fontSize: 'var(--text-font-size-xs)',
          color: 'var(--color-text-muted)',
        }}
      >
        Hover or tab to the button to see the full label.
      </span>
    </div>
  ),
};
