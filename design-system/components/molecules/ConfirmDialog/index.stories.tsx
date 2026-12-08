import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ConfirmDialog } from './index';
import { Button } from '../../atoms/Button';
import { DIALOG_SIZES } from '../Dialog';

const meta: Meta<typeof ConfirmDialog> = {
  title: 'Components/Molecules/ConfirmDialog',
  component: ConfirmDialog,
  parameters: {
    layout: 'centered',
    docs: {
      story: { inline: false, iframeHeight: 420 },
      description: {
        component: [
          '"Are you sure?" on top of `Dialog`, as an `alertdialog`: focus starts on Cancel, an outside click does not close it.',
          '',
          '- Title: a question or the outcome ("Delete this checklist?"). Confirm label: the verb ("Delete"), never "OK" or "Yes".',
          '- `intent="danger"` for deleting or anything that cannot be undone (outline danger button, as in Figma).',
          '- `onConfirm` can return a promise: the button shows a spinner, double clicks are ignored, it closes when the promise resolves and stays open when it rejects.',
          '',
          '**Replaces:** `DeleteModal`, `DiscardFormModal`, `FleetConfirmDialog` and hand-made Radix `AlertDialog` confirmations.',
        ].join('\n'),
      },
    },
  },
  args: {
    defaultOpen: true,
    title: 'Delete this checklist?',
    description:
      'It will be removed from 12 work orders. This cannot be undone.',
    confirmLabel: 'Delete',
    cancelLabel: 'Cancel',
    intent: 'danger',
    size: 'sm',
    onConfirm: () => {},
    trigger: (
      <Button variant="outline" intent="danger">
        Delete checklist
      </Button>
    ),
  },
  argTypes: {
    size: { control: 'inline-radio', options: DIALOG_SIZES },
    intent: { control: 'inline-radio', options: ['base', 'danger'] },
  },
};

export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

/** Delete: danger intent (Figma Destructive). */
export const Destructive: Story = {};

/** A confirmation that is not destructive. */
export const Neutral: Story = {
  args: {
    intent: 'base',
    title: 'Send this purchase order?',
    description: 'Acme Supplies gets an email with the PDF.',
    confirmLabel: 'Send',
    trigger: <Button>Send order</Button>,
  },
};

/** Async confirm: spinner for 1.5s, then closes. */
export const Async: Story = {
  args: {
    onConfirm: () => new Promise((resolve) => setTimeout(resolve, 1500)),
  },
};

/** Discard unsaved changes (replaces DiscardFormModal). */
export const DiscardChanges: Story = {
  args: {
    title: 'Discard changes?',
    description: 'Your edits to this work order will be lost.',
    confirmLabel: 'Discard',
    cancelLabel: 'Keep editing',
    trigger: (
      <Button variant="outline" intent="neutral">
        Close form
      </Button>
    ),
  },
};
