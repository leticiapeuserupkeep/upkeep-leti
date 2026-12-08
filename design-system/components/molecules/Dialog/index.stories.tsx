import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Dialog, DIALOG_SIZES } from './index';
import type { DialogContentProps } from './index';
import { Button } from '../../atoms/Button';
import FormField from '../FormField';
import { Field } from '../Field';
import { Select } from '../Select';

type Args = Pick<DialogContentProps, 'size' | 'preventOutsideClose'> & {
  closeButton?: boolean;
};

const meta: Meta<Args> = {
  title: 'Components/Molecules/Dialog',
  parameters: {
    layout: 'centered',
    // Each story in its own frame: dialogs cover the page.
    docs: {
      story: { inline: false, iframeHeight: 560 },
      description: {
        component: [
          'Modal window over the page: `Dialog.Root` › `Dialog.Content` › `Dialog.Header`, `Dialog.Body`, `Dialog.Footer`.',
          '',
          '- **size** is the width: sm 440 (confirmations) · md 560 ✦ (forms) · lg 720 (tables, detail). Narrow windows get the full width minus 16px each side.',
          '- Header: title (18px) and an optional `subtitle` (14px). The main text goes in the body as `Dialog.Description` (14px), with any fields or lists.',
          '- Same spacing at every size: 24px sides, footer bar with md buttons, close button 20px from the corner.',
          '- Height: at least 200px, at most 720px (or the window minus 24px each side); past that the body scrolls.',
          '- Header and footer stay put; the body scrolls when the dialog is taller than the window.',
          '- Focus trap, Escape, scroll lock and return focus come from the headless Radix primitive.',
          '- Same layer as popovers (`--layer-popover`), so a Select or Combobox opened inside paints above it.',
          '',
          'For "Are you sure?" questions use **ConfirmDialog**.',
          '',
          '**Replaces:** Radix Themes `Dialog` / `AlertDialog` and the `@atomic` `Modal`.',
        ].join('\n'),
      },
    },
  },
  args: { size: 'md', closeButton: true, preventOutsideClose: false },
  argTypes: {
    size: { control: 'inline-radio', options: DIALOG_SIZES },
  },
};

export default meta;
type Story = StoryObj<Args>;

const Actions = ({ action = 'Save' }: { action?: string }) => (
  <>
    <Dialog.Close asChild>
      <Button variant="outline" intent="neutral">
        Cancel
      </Button>
    </Dialog.Close>
    <Button>{action}</Button>
  </>
);

/** Title, the text in the body, and actions. */
export const Default: Story = {
  render: ({ closeButton, ...args }) => (
    <Dialog.Root defaultOpen>
      <Dialog.Trigger asChild>
        <Button>Open dialog</Button>
      </Dialog.Trigger>
      <Dialog.Content {...args}>
        <Dialog.Header title="Rename checklist" closeButton={closeButton} />
        <Dialog.Body>
          <Dialog.Description>
            The new name shows on every work order that uses it.
          </Dialog.Description>
        </Dialog.Body>
        <Dialog.Footer>
          <Actions />
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  ),
};

/** A form: fields in the body, close button, no closing on an outside click. */
export const WithForm: Story = {
  args: { closeButton: true, preventOutsideClose: true },
  render: ({ closeButton, ...args }) => {
    const Demo = () => {
      const [name, setName] = useState('');
      const [role, setRole] = useState('');
      return (
        <Dialog.Root defaultOpen>
          <Dialog.Trigger asChild>
            <Button>Create API token</Button>
          </Dialog.Trigger>
          <Dialog.Content {...args} data-testid="settings-api-token-dialog">
            <Dialog.Header
              title="Create API token"
              subtitle="Tokens act with the role you choose. You can revoke them any time."
              closeButton={closeButton}
            />
            <Dialog.Body>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-md)',
                }}
              >
                <FormField
                  label="Name"
                  required
                  value={name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setName(e.target.value)
                  }
                />
                <Field
                  label="Role"
                  required
                  hint="What the token can see and change"
                >
                  <Select
                    value={role}
                    onValueChange={setRole}
                    placeholder="Choose a role"
                    options={[
                      { value: 'admin', label: 'Administrator' },
                      { value: 'tech', label: 'Technician' },
                      { value: 'viewer', label: 'View only' },
                    ]}
                  />
                </Field>
              </div>
            </Dialog.Body>
            <Dialog.Footer>
              <Actions action="Create token" />
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
      );
    };
    return <Demo />;
  },
};

/** Long content: header and footer stay, the body scrolls. */
export const ScrollingBody: Story = {
  args: { closeButton: true },
  render: ({ closeButton, ...args }) => (
    <Dialog.Root defaultOpen>
      <Dialog.Trigger asChild>
        <Button>Open</Button>
      </Dialog.Trigger>
      <Dialog.Content {...args}>
        <Dialog.Header
          title="Saved files"
          subtitle="42 files on this asset"
          closeButton={closeButton}
        />
        <Dialog.Body>
          {Array.from({ length: 42 }, (_, i) => (
            <p
              key={i}
              style={{
                margin: 0,
                padding: 'var(--space-xs) 0',
                borderBottom: '1px solid var(--color-border-neutral-rest)',
              }}
            >
              Inspection report {i + 1}.pdf
            </p>
          ))}
        </Dialog.Body>
        <Dialog.Footer>
          <Actions action="Done" />
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  ),
};

/** Result dialogs: status icon left of the title, text in the body, Cancel + main action on the right. */
export const Status: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
      {(['success', 'warning', 'danger'] as const).map((status) => (
        <Dialog.Root key={status} defaultOpen={status === 'success'}>
          <Dialog.Trigger asChild>
            <Button variant="outline" intent="neutral">
              {status}
            </Button>
          </Dialog.Trigger>
          <Dialog.Content size={args.size}>
            <Dialog.Header
              status={status}
              title={
                {
                  success: 'Import finished',
                  warning: 'Some rows were skipped',
                  danger: 'Import failed',
                }[status]
              }
              subtitle="assets.csv"
            />
            <Dialog.Body>
              <Dialog.Description>
                {
                  {
                    success: '128 assets were added to Headquarters.',
                    warning: '12 rows had no location and were not imported.',
                    danger:
                      'The file could not be read. Check that it is a CSV and try again.',
                  }[status]
                }
              </Dialog.Description>
            </Dialog.Body>
            <Dialog.Footer
              start={
                <Button variant="ghost" intent="neutral">
                  View import log
                </Button>
              }
            >
              <Actions
                action={
                  {
                    success: 'Go to assets',
                    warning: 'Review skipped rows',
                    danger: 'Try again',
                  }[status]
                }
              />
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
      ))}
    </div>
  ),
};

/** The three widths side by side (open one at a time). */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
      {DIALOG_SIZES.map((size) => (
        <Dialog.Root key={size} defaultOpen={size === 'md'}>
          <Dialog.Trigger asChild>
            <Button variant="outline" intent="neutral">
              {size}
            </Button>
          </Dialog.Trigger>
          <Dialog.Content size={size}>
            <Dialog.Header
              title={
                {
                  sm: 'Delete this part?',
                  md: 'Edit vendor',
                  lg: 'Linked assets',
                }[size]
              }
              subtitle={
                {
                  sm: '440px: confirmations',
                  md: '560px: forms (default)',
                  lg: '720px: tables, lists, detail',
                }[size]
              }
            />
            <Dialog.Footer>
              <Actions />
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
      ))}
    </div>
  ),
};

/** Title with a subtitle, and the text in the body. */
export const SubtitleAndText: Story = {
  render: ({ closeButton, ...args }) => (
    <Dialog.Root defaultOpen>
      <Dialog.Trigger asChild>
        <Button>Open</Button>
      </Dialog.Trigger>
      <Dialog.Content {...args}>
        <Dialog.Header
          title="Archive location"
          subtitle="Building 4 · Headquarters"
          closeButton={closeButton}
        />
        <Dialog.Body>
          <Dialog.Description>
            Its 18 assets and 6 open work orders stay, but nobody can pick this
            location for new ones. You can restore it from Archived locations.
          </Dialog.Description>
        </Dialog.Body>
        <Dialog.Footer>
          <Actions action="Archive" />
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  ),
};
