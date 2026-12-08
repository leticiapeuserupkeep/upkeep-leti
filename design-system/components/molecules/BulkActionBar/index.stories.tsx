import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { BulkActionBar } from './index';
import type { BulkAction } from './types';

const meta: Meta<typeof BulkActionBar> = {
  title: 'Components/Molecules/BulkActionBar',
  component: BulkActionBar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Appears when rows are selected: "N selected", the actions and an x.',
          '',
          '- **No modal for choosing a value.** An action like Update Status or Update Assignee has a `picker`: its button opens the DS Combobox right above the bar (search, optional `filter`) and picking an option applies it.',
          '- **Plain actions** (Deactivate, Delete) just run `onClick`.',
          '- **More:** actions beyond `maxVisible` (3) go in a menu. Pickers there open a short submenu without search, so keep the ones that need search among the visible ones.',
          '- It only draws: the selection and the work stay with the screen.',
        ].join('\n'),
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof BulkActionBar>;

const STATUS = [
  { value: 'open', label: 'Open' },
  { value: 'progress', label: 'In progress' },
  { value: 'hold', label: 'On hold' },
  { value: 'done', label: 'Done' },
];
const PEOPLE = [
  { value: 'unassigned', label: 'Unassigned' },
  { value: 'alex', label: 'Alex Moldiva', category: 'internal' },
  { value: 'carla', label: 'Carla Benitez', category: 'internal' },
  { value: 'acme', label: 'Acme HVAC', category: 'providers' },
  { value: 'tastemade', label: 'Tastemade', category: 'customers' },
];

const ACTIONS: BulkAction[] = [
  {
    key: 'status',
    label: 'Update Status',
    picker: { options: STATUS, onSelect: () => undefined },
  },
  {
    key: 'assignee',
    label: 'Update Assignee',
    picker: {
      options: PEOPLE,
      filter: {
        label: 'Type',
        options: [
          { value: 'internal', label: 'Internal' },
          { value: 'providers', label: 'Providers' },
          { value: 'customers', label: 'Customers' },
        ],
      },
      onSelect: () => undefined,
    },
  },
  { key: 'archive', label: 'Archive', onClick: () => undefined },
  {
    key: 'delete',
    label: 'Delete',
    destructive: true,
    onClick: () => undefined,
  },
];

export const Default: Story = {
  render: () => {
    const [n, setN] = useState(2);
    return (
      <div style={{ minHeight: 420 }}>
        <BulkActionBar
          placement="static"
          count={n}
          actions={ACTIONS}
          onClear={() => setN(0)}
        />
      </div>
    );
  },
};

export const PlainActions: Story = {
  render: () => (
    <BulkActionBar
      placement="static"
      count={1}
      onClear={() => undefined}
      actions={[
        { key: 'deactivate', label: 'Deactivate', onClick: () => undefined },
        { key: 'delete', label: 'Delete', onClick: () => undefined },
      ]}
    />
  ),
};
