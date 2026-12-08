import type { Meta, StoryObj } from '@storybook/react';
import { Text } from './index';
import type { TextVariant, TextColor } from './types';
import { TEXT_VARIANTS } from './constants';

const SAMPLE_TEXT =
  'Keep your assets running, your team aligned, and your work orders under control.';

const LONG_SAMPLE_TEXT =
  'Preventive maintenance for HVAC Unit #42 - Replace air filters, inspect coils, check refrigerant levels, and verify thermostat calibration across all zones in Building A.';

const meta: Meta<typeof Text> = {
  title: 'Components/Atoms/Text',
  component: Text,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Text>;

export const Playground: Story = {
  argTypes: {
    variant: {
      control: 'select',
      options: Object.keys(TEXT_VARIANTS),
    },
    color: {
      control: 'select',
      options: [
        'default',
        'subtle',
        'muted',
        'soft',
        'accent',
        'accentStrong',
        'success',
        'warning',
        'error',
        'keepWhite',
        'keepBlack',
      ] satisfies TextColor[],
    },
    as: {
      control: 'select',
      options: [
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'p',
        'span',
        'div',
        'label',
      ],
    },
    align: {
      control: 'inline-radio',
      options: ['left', 'center', 'right'],
    },
    wrap: {
      control: 'select',
      options: ['wrap', 'nowrap', 'pretty', 'balance'],
    },
    truncate: { control: 'boolean' },
    children: { control: 'text' },
  },
  args: {
    variant: 'bodyMd',
    color: 'default',
    children: SAMPLE_TEXT,
  },
};

interface VariantGroup {
  label: string;
  variants: TextVariant[];
}

const VARIANT_GROUPS: VariantGroup[] = [
  { label: 'Body', variants: ['bodyXs', 'bodySm', 'bodyMd'] },
  {
    label: 'Body Emphasis',
    variants: ['bodyEmphasisXs', 'bodyEmphasisSm', 'bodyEmphasisMd'],
  },
  { label: 'Caption & Subtext', variants: ['subtext', 'caption'] },
  { label: 'Label', variants: ['labelXs', 'labelSm', 'labelMd'] },
  { label: 'Title', variants: ['titleLg', 'titleXl', 'title2xl'] },
  { label: 'Heading', variants: ['heading3xl', 'headingHuge'] },
];

const groupLabelStyle: React.CSSProperties = {
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  paddingBottom: 'var(--space-xs)',
  borderBottom: '1px solid var(--color-border-neutral-base)',
  marginBottom: 'var(--space-sm)',
};

export const AllVariants: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2xl)',
      }}
    >
      {VARIANT_GROUPS.map((group) => (
        <div key={group.label}>
          <Text
            variant="labelXs"
            color="muted"
            as="div"
            style={groupLabelStyle}
          >
            {group.label}
          </Text>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-sm)',
            }}
          >
            {group.variants.map((variant) => (
              <div
                key={variant}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 'var(--space-xl)',
                }}
              >
                <Text
                  variant="bodyXs"
                  color="muted"
                  style={{ width: 150, flexShrink: 0 }}
                >
                  {variant}
                </Text>
                <Text variant={variant}>{SAMPLE_TEXT}</Text>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

const ALL_COLORS = [
  'default',
  'subtle',
  'muted',
  'soft',
  'accent',
  'accentStrong',
  'success',
  'warning',
  'error',
] satisfies TextColor[];

const colorSwatchStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-md)',
  padding: '10px 16px',
  borderRadius: 'var(--radius-xs)',
  border: '1px solid var(--color-border-neutral-base)',
};

export const Colors: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
        gap: 'var(--space-sm)',
      }}
    >
      {ALL_COLORS.map((color) => (
        <div key={color} style={colorSwatchStyle}>
          <Text
            variant="bodyXs"
            color="muted"
            style={{ width: 110, flexShrink: 0 }}
          >
            {color}
          </Text>
          <Text variant="bodyEmphasisMd" color={color}>
            {SAMPLE_TEXT}
          </Text>
        </div>
      ))}
      <div
        style={{
          ...colorSwatchStyle,
          backgroundColor: 'var(--color-surface-neutral-contrast-dark)',
          borderColor: 'transparent',
        }}
      >
        <Text
          variant="bodyXs"
          color="keepWhite"
          style={{ width: 110, flexShrink: 0 }}
        >
          keepWhite
        </Text>
        <Text variant="bodyEmphasisMd" color="keepWhite">
          {SAMPLE_TEXT}
        </Text>
      </div>
      <div style={colorSwatchStyle}>
        <Text
          variant="bodyXs"
          color="muted"
          style={{ width: 110, flexShrink: 0 }}
        >
          keepBlack
        </Text>
        <Text variant="bodyEmphasisMd" color="keepBlack">
          {SAMPLE_TEXT}
        </Text>
      </div>
    </div>
  ),
};

export const Polymorphic: Story = {
  name: 'Polymorphic "as" Prop',
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-xl)',
      }}
    >
      <div>
        <Text variant="labelSm" color="muted">
          Page heading using headingHuge as h1
        </Text>
        <Text variant="headingHuge" as="h1">
          Work Order Dashboard
        </Text>
      </div>

      <div>
        <Text variant="labelSm" color="muted">
          Section title using titleXl as h2
        </Text>
        <Text variant="titleXl" as="h2">
          Preventive Maintenance Schedule
        </Text>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-2xs)',
        }}
      >
        <Text variant="labelSm" color="muted">
          Form label using labelMd as label
        </Text>
        <Text variant="labelMd" as="label">
          Asset Name
        </Text>
      </div>

      <div>
        <Text variant="labelSm" color="muted">
          Paragraph using bodyMd as p
        </Text>
        <Text variant="bodyMd" as="p">
          This work order was created automatically by a recurring maintenance
          trigger. Review the checklist items before marking it as complete.
        </Text>
      </div>

      <div>
        <Text variant="labelSm" color="muted">
          Inline emphasis using bodyEmphasisMd as strong
        </Text>
        <Text variant="bodyMd" as="p">
          Status:{' '}
          <Text variant="bodyEmphasisMd" as="strong" color="success">
            Completed
          </Text>
        </Text>
      </div>
    </div>
  ),
};

export const Truncation: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-xl)',
        maxWidth: 400,
      }}
    >
      <div>
        <Text variant="labelSm" color="muted">
          Without truncation
        </Text>
        <div
          style={{
            padding: 'var(--space-sm)',
            border: '1px dashed var(--color-border-neutral-base)',
            borderRadius: 'var(--radius-xs)',
          }}
        >
          <Text variant="bodyMd">{LONG_SAMPLE_TEXT}</Text>
        </div>
      </div>

      <div>
        <Text variant="labelSm" color="muted">
          With truncation enabled
        </Text>
        <div
          style={{
            padding: 'var(--space-sm)',
            border: '1px dashed var(--color-border-neutral-base)',
            borderRadius: 'var(--radius-xs)',
            display: 'flex',
          }}
        >
          <Text variant="bodyMd" truncate>
            {LONG_SAMPLE_TEXT}
          </Text>
        </div>
      </div>
    </div>
  ),
};
