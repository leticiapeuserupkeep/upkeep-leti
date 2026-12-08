import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconPlusSmall } from 'design-system/icons/outlined';
import { IconDotGrid1x3Horizontal } from 'design-system/icons/outlined';
import { IconFilter1 } from 'design-system/icons/outlined';
import {
  PageHeader,
  PageHeaderNovaButton,
  PageHeaderSidebarToggle,
} from './index';
import Tabs from '../Tabs';
import { Button, IconButton } from '../../atoms/Button';
import { Badge } from '../../atoms/Badge';
import { Select } from '../Select';
import { IconLayoutGrid1 } from 'design-system/icons/outlined';

const meta: Meta<typeof PageHeader> = {
  title: 'Components/Molecules/PageHeader',
  component: PageHeader,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          '60px bar on top of every page (Figma navigation-top 2.0). Left: menu toggle square, back, title (18 bold, tooltip when cut off, Skeleton while loading), Tabs and a view dropdown. Right: up to three icon tools, a divider, the actions (tertiary, secondary, the one main action; text only, no icons) and Nova at the end. Dividers only show between groups that are there.',
          '',
          '**Replaces:** `@atomic/organisms` PageHeader.',
        ].join('\n'),
      },
    },
  },
  args: { title: 'Work Orders' },
};
export default meta;
type Story = StoryObj<typeof PageHeader>;

const Toggle = () => (
  <PageHeaderSidebarToggle label="Hide sidebar" onClick={() => {}} />
);

/** Everything: list page. */
export const ListPage: Story = {
  render: (args) => (
    <PageHeader
      {...args}
      leading={<Toggle />}
      tabs={
        <Tabs.Root defaultValue="all">
          <Tabs.List>
            <Tabs.Trigger value="all">All</Tabs.Trigger>
            <Tabs.Trigger value="mine">Assigned to me</Tabs.Trigger>
            <Tabs.Trigger value="team">My team</Tabs.Trigger>
          </Tabs.List>
        </Tabs.Root>
      }
      onBack={() => {}}
      view={
        <div style={{ width: 168 }}>
          <Select
            size="sm"
            aria-label="View"
            leadingIcon={<IconLayoutGrid1 />}
            defaultValue="all"
            options={[
              { value: 'all', label: 'All work orders' },
              { value: 'overdue', label: 'Overdue' },
              { value: 'mine', label: 'My open work' },
            ]}
          />
        </div>
      }
      tools={
        <>
          <IconButton
            variant="outline"
            intent="neutral"
            icon={<IconFilter1 />}
            aria-label="Filters"
          />
          <IconButton
            variant="outline"
            intent="neutral"
            icon={<IconPlusSmall />}
            aria-label="Add column"
          />
          <IconButton
            variant="outline"
            intent="neutral"
            icon={<IconDotGrid1x3Horizontal />}
            aria-label="More"
          />
        </>
      }
      actions={
        <>
          <Button variant="ghost" intent="base">
            Export
          </Button>
          <Button variant="soft" intent="neutral">
            Import
          </Button>
          <Button>Create work order</Button>
        </>
      }
      trailing={<PageHeaderNovaButton label="Ask Nova" onClick={() => {}} />}
    />
  ),
};

/** Detail page: back, record title, status, actions. */
export const DetailPage: Story = {
  render: () => (
    <PageHeader
      leading={<Toggle />}
      onBack={() => {}}
      title="Quarterly HVAC inspection · Building 4 rooftop units and air handlers"
      view={<Badge intent="warning">On hold</Badge>}
      actions={
        <>
          <Button variant="outline" intent="neutral">
            Edit
          </Button>
          <Button>Start work</Button>
        </>
      }
    />
  ),
};

export const Loading: Story = { args: { loading: true, onBack: () => {} } };

export const TitleOnly: Story = {};
