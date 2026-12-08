import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconGauge } from 'design-system/icons/outlined';
import { IconPencil } from 'design-system/icons/outlined';
import { IconSquareBehindSquare1 } from 'design-system/icons/outlined';
import { IconTrashCan } from 'design-system/icons/outlined';
import { StatusBadge } from '../../molecules/StatusBadge';
import { Button } from '../../atoms/Button';
import { EmptyState } from '../../molecules/EmptyState';
import DataTable from './index';
import type { DataTableColumn } from './index';

interface WorkOrder {
  id: string;
  title: string;
  description: string;
  status: 'Open' | 'In progress' | 'On hold' | 'Done';
  priority: 'High' | 'Medium' | 'Low' | null;
  assignees: string[];
  labels: string[];
  images: number;
  due: Date | null;
  cost: number;
}

const PEOPLE = [
  'Ana Torres',
  'Bruno Díaz',
  'Carla Ruiz',
  'Diego Paz',
  'Elena Sosa',
  'Fabián Luna',
];
const LABELS = [
  'HVAC',
  'Electrical',
  'Safety inspection',
  'Preventive',
  'Plumbing',
];
// Example photos (seeded, so each one is always the same picture). Without
// network they fall back to the empty thumbnail.
const PHOTOS = [1, 2, 3, 4, 5].map(
  (n) => `https://picsum.photos/seed/upkeep-asset-${n}/160/160`,
);
const STATUS = ['Open', 'In progress', 'On hold', 'Done'] as const;

const ROWS: WorkOrder[] = Array.from({ length: 14 }, (_, i) => ({
  id: String(140 - i).padStart(3, '0'),
  title: [
    'Copeland Scroll compressor noise on rooftop unit 3',
    'Roof hatch left open',
    'Suite B temperature check',
    'Replace filters',
    'Elevator inspection',
  ][i % 5],
  description: [
    'This work order was generated from a recurring schedule and needs a technician on site',
    'Contractor servicing the north wing',
    '',
  ][i % 3],
  status: STATUS[i % 4],
  priority: (['High', 'Medium', 'Low', null] as const)[i % 4],
  assignees: PEOPLE.slice(0, (i % 5) + (i % 3 === 0 ? 0 : 1)),
  labels: LABELS.slice(0, i % 4),
  images: [0, 1, 2, 4, 3][i % 5],
  due: i % 3 === 2 ? null : new Date(2026, 11, 1 + i),
  cost: 120 + i * 37.5,
}));

const WO_STATUS = {
  Open: 'open',
  'In progress': 'inProgress',
  'On hold': 'onHold',
  Done: 'complete',
} as const;

const columns: DataTableColumn<WorkOrder>[] = [
  {
    id: 'id',
    header: 'WO #',
    width: 120,
    accessor: (r) => r.id,
    cell: (r) => (
      <span style={{ color: 'var(--color-text-accent)' }}>{r.id}</span>
    ),
  },
  {
    id: 'title',
    header: 'Work Order Title',
    width: 260,
    accessor: (r) => r.title,
    cell: (r) => <DataTable.TextCell>{r.title}</DataTable.TextCell>,
  },
  {
    id: 'description',
    header: 'Description',
    width: 240,
    accessor: (r) => r.description,
    cell: (r) =>
      r.description ? (
        <DataTable.TextCell>{r.description}</DataTable.TextCell>
      ) : (
        <DataTable.EmptyValue />
      ),
  },
  {
    id: 'status',
    header: 'Status',
    width: 150,
    accessor: (r) => r.status,
    cell: (r) => (
      <StatusBadge
        kind="workOrder"
        value={WO_STATUS[r.status]}
        label={r.status}
      />
    ),
  },
  {
    id: 'priority',
    header: 'Priority',
    width: 130,
    accessor: (r) => r.priority,
    cell: (r) =>
      r.priority ? (
        <DataTable.PriorityCell value={r.priority} label={r.priority} />
      ) : (
        <DataTable.EmptyValue />
      ),
  },
  {
    id: 'assignees',
    header: 'Assigned to',
    width: 200,
    sortable: false,
    cell: (r) => (
      <DataTable.PeopleCell
        people={r.assignees.map((a) => ({ id: a, name: a }))}
      />
    ),
  },
  {
    id: 'images',
    header: 'Images',
    width: 150,
    sortable: false,
    accessor: (r) => r.images,
    cell: (r) => (
      <DataTable.ImageCell
        images={Array.from({ length: r.images }, (_, n) => ({
          id: `${r.id}-${n}`,
          src: PHOTOS[(Number(r.id) + n) % PHOTOS.length],
          alt: `Photo ${n + 1}`,
        }))}
      />
    ),
  },
  {
    id: 'labels',
    header: 'Tags',
    width: 220,
    sortable: false,
    cell: (r) => (
      <DataTable.TagListCell
        variant="tag"
        max={2}
        items={r.labels.map((l) => ({ id: l, label: l }))}
      />
    ),
  },
  {
    id: 'due',
    header: 'Due date',
    width: 140,
    accessor: (r) => r.due,
    cell: (r) =>
      r.due ? r.due.toLocaleDateString() : <DataTable.EmptyValue />,
  },
  {
    id: 'cost',
    header: 'Cost',
    width: 120,
    align: 'end',
    accessor: (r) => r.cost,
    cell: (r) => (
      <DataTable.NumberCell>{`$${r.cost.toFixed(2)}`}</DataTable.NumberCell>
    ),
  },
  {
    id: 'actions',
    header: 'Actions',
    hideHeader: true,
    pin: 'right',
    width: 56,
    cell: (r) => (
      <DataTable.ActionsCell
        data-testid={`wo-actions-${r.id}`}
        actions={[
          {
            id: 'edit',
            label: 'Edit',
            icon: <IconPencil />,
            onSelect: () => {},
          },
          {
            id: 'duplicate',
            label: 'Duplicate',
            icon: <IconSquareBehindSquare1 />,
            onSelect: () => {},
          },
          {
            id: 'delete',
            label: 'Delete',
            icon: <IconTrashCan />,
            destructive: true,
            onSelect: () => {},
          },
        ]}
      />
    ),
  },
];

const meta: Meta<typeof DataTable> = {
  title: 'Components/Organisms/DataTable',
  component: DataTable,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'A table with the work order list look: a white card (1px border, radius 8), 48px header and 60px rows, 1px row dividers, subtle gray hover and neutral gray selected rows.',
          '',
          '- **First column fixed** while scrolling sideways; a last "···" column (`pin: "right"`) is fixed too.',
          '- **Sortable** headers (click: ascending → descending → off) and **resizable** columns (drag the right edge of a header, or focus the handle and use the arrow keys). Save the layout with `columnWidths` / `onColumnWidthsChange`.',
          '- **Selection:** a checkbox column at the start (select all in the header); with rows selected a bar with the count and your **bulk actions** replaces the title bar.',
          '- **Expandable rows:** `renderExpandedRow` adds a chevron after the checkbox; the row opens to show more information (description, sub-items, history) under it. Sections with `groups` fold too.',
          '- **Cells:** `TextCell` and `TwoLineCell` end in an ellipsis with a tooltip with the full text; `TagListCell` shows 1 or 2 badges, tags or chips and a "+N" whose tooltip lists the rest; `PeopleCell` shows avatars, 3 overlapped and then "+N" (one person shows as a single avatar; its tooltip has the name); `NumberCell`; `EmptyValue`; `ActionsCell` (the row menu).',
          '- Loading shows Skeleton rows, not a spinner. No rows: pass the DS EmptyState.',
          '',
          '**Replaces:** `@atomic/organisms` Table.',
        ].join('\n'),
      },
    },
  },
  args: {
    columns,
    rows: ROWS,
    getRowId: (r: WorkOrder) => r.id,
    'aria-label': 'Work orders',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 1000 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof DataTable<WorkOrder>>;

export const Default: Story = {
  render: (args) => {
    const [ids, setIds] = useState<string[]>([]);
    return (
      <DataTable
        {...args}
        selectable
        selectedRowIds={ids}
        onSelectedRowIdsChange={setIds}
        renderExpandedRow={(r) => (
          <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 420 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                Description
              </div>
              <div style={{ color: 'var(--color-text-subtle)' }}>
                {r.description || 'No description yet.'}
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                Assigned to
              </div>
              <div style={{ color: 'var(--color-text-subtle)' }}>
                {r.assignees.join(', ') || 'Nobody'}
              </div>
            </div>
          </div>
        )}
        isRowExpandable={(r) => r.status !== 'Done'}
        bulkActions={({ selectedIds }) => (
          <>
            <Button size="sm" variant="outline" intent="neutral">
              Assign
            </Button>
            <Button size="sm" variant="outline" intent="neutral">
              Export {selectedIds.length}
            </Button>
            <Button size="sm" variant="outline" intent="danger">
              Delete
            </Button>
          </>
        )}
        maxHeight={520}
      />
    );
  },
};

export const Plain: Story = {};

export const Expandable: Story = {
  name: 'Expandable rows',
  render: (args) => (
    <DataTable
      {...args}
      defaultExpandedRowIds={['139']}
      renderExpandedRow={(r) => (
        <div style={{ color: 'var(--color-text-subtle)', maxWidth: 520 }}>
          {r.description || 'No description yet.'}
        </div>
      )}
    />
  ),
};

export const ChevronFirst: Story = {
  name: 'Chevron before the checkbox',
  render: (args) => (
    <DataTable
      {...args}
      selectable
      expanderPosition="start"
      renderExpandedRow={(r) => (
        <div style={{ color: 'var(--color-text-subtle)', maxWidth: 520 }}>
          {r.description || 'No description yet.'}
        </div>
      )}
    />
  ),
};

export const BulkActions: Story = {
  name: 'Selection and bulk actions',
  render: (args) => {
    const [ids, setIds] = useState<string[]>(['139', '137']);
    return (
      <DataTable
        {...args}
        selectable
        selectedRowIds={ids}
        onSelectedRowIdsChange={setIds}
        bulkActions={
          <>
            <Button size="sm" variant="outline" intent="neutral">
              Assign
            </Button>
            <Button size="sm" variant="outline" intent="danger">
              Delete
            </Button>
          </>
        }
      />
    );
  },
};

const detail = (r: WorkOrder) => (
  <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
    <div style={{ maxWidth: 420 }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>Description</div>
      <div style={{ color: 'var(--color-text-subtle)' }}>
        {r.description || 'No description yet.'}
      </div>
    </div>
    <div>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>Assigned to</div>
      <div style={{ color: 'var(--color-text-subtle)' }}>
        {r.assignees.join(', ') || 'Nobody'}
      </div>
    </div>
  </div>
);

const bulk = ({ selectedIds }: { selectedIds: string[] }) => (
  <>
    <Button size="sm" variant="outline" intent="neutral">
      Assign
    </Button>
    <Button size="sm" variant="outline" intent="neutral">
      Export {selectedIds.length}
    </Button>
    <Button size="sm" variant="outline" intent="danger">
      Delete
    </Button>
  </>
);

export const Groups: Story = {
  render: (args) => (
    <DataTable
      {...args}
      rows={undefined}
      selectable
      renderExpandedRow={detail}
      isRowExpandable={(r) => r.status !== 'Done'}
      bulkActions={bulk}
      groups={STATUS.map((s, i) => ({
        id: s,
        label: s,
        rows: ROWS.filter((r) => r.status === s),
        defaultCollapsed: i === 3,
      }))}
    />
  ),
};

export const Small: Story = { args: { size: 'sm' } };

export const Loading: Story = { args: { loading: true } };

export const Empty: Story = {
  args: {
    rows: [],
    emptyState: (
      <EmptyState
        size="sm"
        icon={<IconGauge />}
        title="No work orders yet"
        description="Create one to start tracking the work."
        primaryAction={{ label: 'Create work order', onClick: () => {} }}
      />
    ),
  },
};

export const ManyTags: Story = {
  name: 'Badges, tags and chips',
  render: () => {
    const items = [
      'HVAC',
      'Electrical',
      'Safety inspection',
      'Preventive maintenance of the building',
      'Plumbing',
    ].map((l) => ({ id: l, label: l }));
    const rows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    return (
      <DataTable
        getRowId={(r: { id: string }) => r.id}
        rows={rows}
        aria-label="Variants"
        columns={[
          {
            id: 'badge',
            header: 'Badges (max 2)',
            width: 260,
            cell: (r) => (
              <DataTable.TagListCell
                items={items.slice(0, r.id === 'a' ? 1 : 5).map((i, k) => ({
                  ...i,
                  intent: (
                    ['base', 'success', 'warning', 'danger', 'neutral'] as const
                  )[k],
                }))}
              />
            ),
          },
          {
            id: 'tag',
            header: 'Tags (max 2)',
            width: 260,
            cell: (r) => (
              <DataTable.TagListCell
                variant="tag"
                items={items.slice(0, r.id === 'a' ? 1 : 5)}
              />
            ),
          },
          {
            id: 'chip',
            header: 'Chips (max 1)',
            width: 260,
            cell: (r) => (
              <DataTable.TagListCell
                variant="chip"
                max={1}
                items={items.slice(0, r.id === 'a' ? 1 : 5)}
              />
            ),
          },
        ]}
      />
    );
  },
};
