import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useToasts } from '@upkeepapp/upkeep-components';
import { Toast, ToastViewport } from './index';
import { Button } from '../../atoms/Button';

const meta: Meta<typeof Toast> = {
  title: 'Components/Molecules/Toast',
  component: Toast,
  parameters: {
    docs: {
      description: {
        component: [
          'Short feedback after an action: status icon, message, optional subtitle and body, one text action, close (X). White panel, shadow 5, top right; slides in from the right and out faster.',
          '',
          'Screens keep calling `useToasts().addToast({ variant, header, subtitle, bodyContent, dismissDelay })` from `@upkeepapp/upkeep-components`; `ToastViewport` (mounted once in the app) renders them with this DS Toast.',
          '',
          '- Message says what happened, past tense, no “successfully”: “Work order saved”.',
          '- Errors say what to do: “Couldn’t save. Try again.”',
          '- `loading` uses the small Spinner; long waits on a page use Skeletons.',
        ].join('\n'),
      },
    },
  },
  args: {
    variant: 'success',
    header: 'Work order saved',
    subtitle: 'WO-1043 · Rooftop unit 3',
    onDismiss: () => {},
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['info', 'success', 'warning', 'error', 'loading'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Toast>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Toast variant="success" header="Work order saved" onDismiss={() => {}} />
      <Toast
        variant="info"
        header="3 assets were moved to Building 4"
        onDismiss={() => {}}
      />
      <Toast
        variant="warning"
        header="12 rows were skipped"
        subtitle="assets.csv"
        onDismiss={() => {}}
      />
      <Toast
        variant="error"
        header="Couldn’t save the work order"
        bodyContent="Check your connection and try again."
        onDismiss={() => {}}
      />
      <Toast
        variant="loading"
        header="Exporting 240 work orders…"
        dismissable={false}
      />
      <Toast
        variant="success"
        header="Checklist deleted"
        action={{ label: 'Undo', onClick: () => {} }}
        onDismiss={() => {}}
      />
    </div>
  ),
};

/** The real flow: addToast from the shared hook, shown by ToastViewport. */
export const LiveStack: Story = {
  render: function Render() {
    const { addToast } = useToasts();
    return (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button
          onClick={() =>
            addToast({ variant: 'success', header: 'Work order saved' })
          }
        >
          Success
        </Button>
        <Button
          variant="outline"
          intent="neutral"
          onClick={() =>
            addToast({
              variant: 'error',
              header: 'Couldn’t save the work order',
              bodyContent: 'Try again.',
            })
          }
        >
          Error
        </Button>
        <Button
          variant="outline"
          intent="neutral"
          onClick={() =>
            addToast({
              variant: 'warning',
              header: '12 rows were skipped',
              subtitle: 'assets.csv',
              dismissDelay: 6000,
            })
          }
        >
          Warning
        </Button>
        <ToastViewport />
      </div>
    );
  },
};
