import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconDotGrid1x3Horizontal } from 'design-system/icons/outlined';
import { IconPencil } from 'design-system/icons/outlined';
import { IconSquareBehindSquare1 } from 'design-system/icons/outlined';
import { IconTrashCan } from 'design-system/icons/outlined';
import { IconArchive1 } from 'design-system/icons/outlined';
import { Button, IconButton } from 'design-system/components/atoms/Button';
import { BadgeDot } from 'design-system/components/atoms/Badge';
import type { BadgeIntent } from 'design-system/components/atoms/Badge/types';
import Dropdown from './index';

const WORK_ORDER_STATUS: {
  value: string;
  label: string;
  intent: BadgeIntent;
}[] = [
  { value: 'open', label: 'Open', intent: 'neutral' },
  { value: 'inProgress', label: 'In progress', intent: 'base' },
  { value: 'onHold', label: 'On hold', intent: 'warning' },
  { value: 'complete', label: 'Done', intent: 'success' },
];

const meta: Meta<typeof Dropdown.Root> = {
  title: 'Components/Molecules/Dropdown',
  component: Dropdown.Root,
  parameters: {
    docs: {
      description: {
        component: [
          'A menu of actions or choices that opens from a button. Headless Radix DropdownMenu styled from the Web Kit (Menu › _item-menu).',
          '',
          '- Rows 32px (`size="md"` ✦) or 24px (`"sm"`): label, optional icon, second line (`description`), shortcut.',
          '- Hover: subtle gray. Pressed: soft gray. Chosen radio / checkbox: soft gray with medium text; marks are accent blue.',
          '- `variant="destructive"` for delete-type actions, last and after a separator.',
          '- Groups: `Dropdown.Label` + `Dropdown.Separator`. Submenus: `Dropdown.Sub` › `SubTrigger` + `SubContent` (plain list: label, icon, `trailing` tag — no search or multiselect). Rows in one panel share the same slots when any row has a leading icon or trailing tag/chevron.',
          '- Keyboard: arrows move, Enter picks, Escape closes, typing jumps to an item.',
          '- To pick a value for a form field use Select (Combobox for long lists).',
          '',
          '**Replaces:** Radix Themes `DropdownMenu` and `@atomic` menus.',
        ].join('\n'),
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: 320, padding: 24 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Dropdown.Root>;

// The trigger child must forward props and ref (Dropdown.Trigger is asChild).
const More = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'>
>((props, ref) => (
  <IconButton
    ref={ref}
    variant="outline"
    intent="neutral"
    icon={<IconDotGrid1x3Horizontal />}
    aria-label="More actions"
    {...props}
  />
));
More.displayName = 'More';

export const Actions: Story = {
  render: () => (
    <Dropdown.Root defaultOpen>
      <Dropdown.Trigger>
        <More />
      </Dropdown.Trigger>
      <Dropdown.Content align="start">
        <Dropdown.Item leadingIcon={<IconPencil />} shortcut="⌘ E">
          Edit
        </Dropdown.Item>
        <Dropdown.Item leadingIcon={<IconSquareBehindSquare1 />} shortcut="⌘ D">
          Duplicate
        </Dropdown.Item>
        <Dropdown.Item leadingIcon={<IconArchive1 />} disabled>
          Archive
        </Dropdown.Item>
        <Dropdown.Separator />
        <Dropdown.Item variant="destructive" leadingIcon={<IconTrashCan />}>
          Delete
        </Dropdown.Item>
      </Dropdown.Content>
    </Dropdown.Root>
  ),
};

export const WithDescriptions: Story = {
  render: () => (
    <Dropdown.Root defaultOpen>
      <Dropdown.Trigger>
        <Button variant="outline" intent="neutral">
          Export
        </Button>
      </Dropdown.Trigger>
      <Dropdown.Content minWidth={260}>
        <Dropdown.Item description="Work orders and their fields">
          Standard export
        </Dropdown.Item>
        <Dropdown.Item description="Also the comments and status changes">
          With updates
        </Dropdown.Item>
      </Dropdown.Content>
    </Dropdown.Root>
  ),
};

export const Choices: Story = {
  render: () => {
    const [view, setView] = useState('table');
    const [cols, setCols] = useState({
      priority: true,
      due: true,
      asset: false,
    });
    return (
      <Dropdown.Root defaultOpen>
        <Dropdown.Trigger>
          <Button variant="outline" intent="neutral">
            View
          </Button>
        </Dropdown.Trigger>
        <Dropdown.Content>
          <Dropdown.Label>Layout</Dropdown.Label>
          <Dropdown.RadioGroup value={view} onValueChange={setView}>
            <Dropdown.RadioItem value="table">Table</Dropdown.RadioItem>
            <Dropdown.RadioItem value="board">Board</Dropdown.RadioItem>
            <Dropdown.RadioItem value="calendar">Calendar</Dropdown.RadioItem>
          </Dropdown.RadioGroup>
          <Dropdown.Separator />
          <Dropdown.Label>Columns</Dropdown.Label>
          {(Object.keys(cols) as (keyof typeof cols)[]).map((k) => (
            <Dropdown.CheckboxItem
              key={k}
              checked={cols[k]}
              onCheckedChange={(v) =>
                setCols((c) => ({ ...c, [k]: v === true }))
              }
              onSelect={(e) => e.preventDefault()}
            >
              {k === 'due' ? 'Due date' : k[0].toUpperCase() + k.slice(1)}
            </Dropdown.CheckboxItem>
          ))}
        </Dropdown.Content>
      </Dropdown.Root>
    );
  },
};

export const Submenu: Story = {
  render: () => {
    const [status, setStatus] = useState<string | null>(null);
    const triggerIntent =
      WORK_ORDER_STATUS.find((s) => s.value === status)?.intent ?? 'neutral';
    return (
      <Dropdown.Root defaultOpen>
        <Dropdown.Trigger>
          <More />
        </Dropdown.Trigger>
        <Dropdown.Content>
          <Dropdown.Item leadingIcon={<IconPencil />}>Edit</Dropdown.Item>
          <Dropdown.Sub>
            <Dropdown.SubTrigger
              leadingIcon={<BadgeDot intent={triggerIntent} size="md" />}
            >
              Change status
            </Dropdown.SubTrigger>
            <Dropdown.SubContent>
              {WORK_ORDER_STATUS.slice(0, 3).map((option) => (
                <Dropdown.Item
                  key={option.value}
                  leadingIcon={<BadgeDot intent={option.intent} size="md" />}
                  onSelect={() => setStatus(option.value)}
                >
                  <span
                    style={{
                      fontWeight:
                        status === option.value
                          ? 'var(--font-weight-medium)'
                          : undefined,
                    }}
                  >
                    {option.label}
                  </span>
                </Dropdown.Item>
              ))}
              <Dropdown.Separator />
              <Dropdown.Item
                leadingIcon={
                  <BadgeDot intent={WORK_ORDER_STATUS[3].intent} size="md" />
                }
                onSelect={() => setStatus(WORK_ORDER_STATUS[3].value)}
              >
                <span
                  style={{
                    fontWeight:
                      status === WORK_ORDER_STATUS[3].value
                        ? 'var(--font-weight-medium)'
                        : undefined,
                  }}
                >
                  {WORK_ORDER_STATUS[3].label}
                </span>
              </Dropdown.Item>
            </Dropdown.SubContent>
          </Dropdown.Sub>
        </Dropdown.Content>
      </Dropdown.Root>
    );
  },
};

export const Small: Story = {
  render: () => (
    <Dropdown.Root defaultOpen>
      <Dropdown.Trigger>
        <IconButton
          size="sm"
          variant="ghost"
          intent="neutral"
          icon={<IconDotGrid1x3Horizontal />}
          aria-label="Row actions"
        />
      </Dropdown.Trigger>
      <Dropdown.Content size="sm" minWidth={140}>
        <Dropdown.Item leadingIcon={<IconPencil />}>Edit</Dropdown.Item>
        <Dropdown.Item variant="destructive" leadingIcon={<IconTrashCan />}>
          Delete
        </Dropdown.Item>
      </Dropdown.Content>
    </Dropdown.Root>
  ),
};
