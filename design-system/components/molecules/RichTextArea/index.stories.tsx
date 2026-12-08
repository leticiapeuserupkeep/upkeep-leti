import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { RichTextArea } from './index';
import { Field } from '../Field';

const meta: Meta<typeof RichTextArea> = {
  title: 'Components/Molecules/RichTextArea',
  component: RichTextArea,
  parameters: {
    docs: {
      description: {
        component: [
          'Text area with a formatting bar inside the box: bold, italic, underline, strikethrough and alignment. Value is HTML.',
          '',
          'Pressed tools are neutral (not blue: chosen states are not actions). `tools` picks which ones show; `toolbar={false}` hides the bar. Count and "Write with AI" work as in `TextArea`.',
        ].join('\n'),
      },
    },
  },
  args: { placeholder: 'Write the instructions', 'aria-label': 'Instructions' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof RichTextArea>;

export const Playground: Story = {};

export const InAField: Story = {
  render: function Render() {
    const [html, setHtml] = useState(
      '<p><strong>Before you start:</strong> lock out the unit.</p><p style="text-align: center">Check the compressor</p><p><em>Report</em> anything <u>unusual</u>.</p>',
    );
    return (
      <Field label="Instructions" hint="Technicians see this on the work order">
        <RichTextArea
          value={html}
          onChange={(h) => setHtml(h)}
          showCount
          maxLength={2000}
          onWriteWithAI={() => {}}
        />
      </Field>
    );
  },
};

/** Only some tools. */
export const FewTools: Story = {
  args: { tools: ['bold', 'italic', 'underline'] },
};

export const ErrorAndDisabled: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Field label="Instructions" required error="Add instructions">
        <RichTextArea placeholder="Write the instructions" />
      </Field>
      <RichTextArea
        aria-label="Disabled"
        disabled
        defaultValue="<p>Disabled</p>"
      />
    </div>
  ),
};
