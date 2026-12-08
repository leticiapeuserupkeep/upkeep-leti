import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconFolder1 } from 'design-system/icons/outlined';
import { IconFileDownload } from 'design-system/icons/outlined';
import Tabs from './index';

const meta: Meta<typeof Tabs.Root> = {
  title: 'Components/Molecules/Tabs',
  component: Tabs.Root,
  parameters: {
    docs: {
      description: {
        component: [
          'Tabs switch between views of the same page or panel. Headless Radix Tabs styled from the Web Kit (Tabs › _trigger-tab).',
          '',
          '- `size="md"` (40px) on pages; `size="sm"` (32px) in cards, panels and toolbars.',
          '- Rest: subtle text. Hover: a light gray chip. Selected: default text in medium with a 2px blue underline that grows in. Disabled: soft text.',
          '- Optional `icon` before the label. Labels are short nouns ("Files", "Exports").',
          '- In the Page Header use `<Tabs.List divider={false}>`: the header line is the baseline.',
          '- Keyboard: arrows move between tabs, Home / End jump.',
          '',
          '**Replaces:** Radix Themes `Tabs` in scenes and `@atomic` tab bars.',
        ].join('\n'),
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 480 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Tabs.Root>;

const Panel = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      padding: '16px 0',
      color: 'var(--color-text-subtle)',
      fontSize: 14,
    }}
  >
    {children}
  </div>
);

export const Default: Story = {
  render: () => (
    <Tabs.Root defaultValue="files">
      <Tabs.List>
        <Tabs.Trigger value="exports">Exports</Tabs.Trigger>
        <Tabs.Trigger value="files">Files</Tabs.Trigger>
        <Tabs.Trigger value="imports">Imports</Tabs.Trigger>
        <Tabs.Trigger value="archived" disabled>
          Archived
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="exports">
        <Panel>Exports you asked for</Panel>
      </Tabs.Content>
      <Tabs.Content value="files">
        <Panel>Files uploaded to this account</Panel>
      </Tabs.Content>
      <Tabs.Content value="imports">
        <Panel>Imports in progress and done</Panel>
      </Tabs.Content>
    </Tabs.Root>
  ),
};

export const Small: Story = {
  render: () => (
    <Tabs.Root defaultValue="default" size="sm">
      <Tabs.List>
        <Tabs.Trigger value="default">Default</Tabs.Trigger>
        <Tabs.Trigger value="links">Vehicle links</Tabs.Trigger>
        <Tabs.Trigger value="logs">Logs</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="default">
        <Panel>Default settings</Panel>
      </Tabs.Content>
      <Tabs.Content value="links">
        <Panel>Linked vehicles</Panel>
      </Tabs.Content>
      <Tabs.Content value="logs">
        <Panel>Sync logs</Panel>
      </Tabs.Content>
    </Tabs.Root>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <Tabs.Root defaultValue="files">
      <Tabs.List>
        <Tabs.Trigger value="exports" icon={<IconFileDownload />}>
          Exports
        </Tabs.Trigger>
        <Tabs.Trigger value="files" icon={<IconFolder1 />}>
          Files
        </Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  ),
};

export const Overflow: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <Tabs.Root defaultValue="t1">
        <Tabs.List>
          {[
            'Details',
            'Assignment',
            'Images',
            'Tasks',
            'Time',
            'Parts',
            'Costs',
          ].map((l, i) => (
            <Tabs.Trigger key={l} value={`t${i + 1}`}>
              {l}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs.Root>
    </div>
  ),
};
