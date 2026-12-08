import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TextArea } from './index';
import { Field } from '../Field';

const meta: Meta<typeof TextArea> = {
  title: 'Components/Molecules/TextArea',
  component: TextArea,
  parameters: {
    docs: {
      description: {
        component: [
          'Multi-line text in the same box as the text field: hover, focus ring and error match. Grows from `rows` (3) to `maxRows` (10), then scrolls.',
          '',
          '- Inside a `Field` for the label (on top or left, or none with `aria-label`), helper and error.',
          '- `showCount` adds a count at the bottom right ("120 / 500" with `maxLength`); it turns red at the limit.',
          '- `onWriteWithAI` adds a "Write with AI" button at the bottom right, inside the box (blue: it is an action).',
          '- For bold, italic, sizes and alignment use `RichTextArea`.',
        ].join('\n'),
      },
    },
  },
  args: { placeholder: 'Describe the problem', 'aria-label': 'Description' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof TextArea>;

export const Playground: Story = {};

/** With and without label, helper and error. */
export const InAField: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Field label="Description" hint="Shown on the work order">
        <TextArea placeholder="Describe the problem" />
      </Field>
      <Field label="Description" required error="Add a description">
        <TextArea placeholder="Describe the problem" />
      </Field>
      <Field label="Notes" labelPosition="left">
        <TextArea placeholder="Label on the left" />
      </Field>
      <TextArea
        aria-label="Comment"
        placeholder="No visible label (aria-label)"
      />
    </div>
  ),
};

/** Count at the bottom right; red at the limit. */
export const WithCount: Story = {
  render: function Render() {
    const [v, setV] = useState(
      'The compressor makes a loud noise when it starts.',
    );
    return (
      <Field label="Description">
        <TextArea value={v} onChange={setV} showCount maxLength={120} />
      </Field>
    );
  },
};

/** "Write with AI" inside the box, with the count. */
export const WithAI: Story = {
  render: function Render() {
    const [v, setV] = useState('');
    const [busy, setBusy] = useState(false);
    const draft = () => {
      setBusy(true);
      setTimeout(() => {
        setV(
          'Inspect the rooftop unit compressor: check the contactor, capacitor and refrigerant levels, then run a full cycle.',
        );
        setBusy(false);
      }, 1200);
    };
    return (
      <Field label="Instructions">
        <TextArea
          value={v}
          onChange={setV}
          showCount
          maxLength={500}
          onWriteWithAI={draft}
          aiLoading={busy}
          placeholder="Write or let AI draft it"
        />
      </Field>
    );
  },
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <TextArea aria-label="Rest" placeholder="Rest" />
      <TextArea aria-label="Filled" defaultValue="Filled text" />
      <TextArea aria-label="Error" defaultValue="Too short" invalid />
      <TextArea aria-label="Disabled" placeholder="Disabled" disabled />
      <TextArea aria-label="Read-only" defaultValue="Read-only text" readOnly />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
        <TextArea
          key={s}
          size={s}
          aria-label={s}
          placeholder={`Size ${s}`}
          rows={2}
        />
      ))}
    </div>
  ),
};
