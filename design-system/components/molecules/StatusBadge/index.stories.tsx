import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { StatusBadge } from './index';

const meta: Meta<typeof StatusBadge> = {
  title: 'Components/Molecules/StatusBadge',
  component: StatusBadge,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Work order status, request status and priority, shown the same way on every screen (lists, drawers, dropdowns, forms). **Not a Badge.**',
          '',
          '- **Status:** the status icon (20px, in its color) plus the label. Icons follow the work order status menu, in our colors: open = dashed circle (slate), in progress = arrow circle (blue), on hold = pause circle (orange), complete = check circle (green). Do not create new icons or colors for these statuses.',
          '- **Priority:** always a 20px flag in the priority color (none gray, low blue, medium orange, high red) plus the label.',
          '- Long labels end in an ellipsis with the full text in a tooltip. The screen passes the translated `label`.',
        ].join('\n'),
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof StatusBadge>;

const row: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--space-xs)',
  alignItems: 'center',
  flexWrap: 'wrap',
};

export const WorkOrderStatuses: Story = {
  render: () => (
    <div style={row}>
      <StatusBadge kind="workOrder" value="requested" label="Requested" />
      <StatusBadge kind="workOrder" value="open" label="Open" />
      <StatusBadge kind="workOrder" value="inProgress" label="In Progress" />
      <StatusBadge kind="workOrder" value="onHold" label="On Hold" />
      <StatusBadge kind="workOrder" value="complete" label="Complete" />
      <StatusBadge
        kind="workOrder"
        value="Waiting on vendor"
        label="Waiting on vendor"
      />
    </div>
  ),
};

export const Priorities: Story = {
  render: () => (
    <div style={row}>
      <StatusBadge kind="priority" value="NONE" label="None" />
      <StatusBadge kind="priority" value="LOW" label="Low" />
      <StatusBadge kind="priority" value="MEDIUM" label="Medium" />
      <StatusBadge kind="priority" value="HIGH" label="High" />
    </div>
  ),
};

/** How it reads inside a dense list, the main place it is used. */
export const InATable: Story = {
  render: () => {
    const rows = [
      {
        id: '023',
        title: 'Replace HVAC filter',
        status: 'open',
        s: 'Open',
        p: 'LOW',
        pl: 'Low',
      },
      {
        id: '022',
        title: 'Forklift inspection',
        status: 'inProgress',
        s: 'In Progress',
        p: 'HIGH',
        pl: 'High',
      },
      {
        id: '021',
        title: 'Boiler pressure check',
        status: 'onHold',
        s: 'On Hold',
        p: 'MEDIUM',
        pl: 'Medium',
      },
      {
        id: '020',
        title: 'Lighting retrofit, floor 2',
        status: 'complete',
        s: 'Complete',
        p: 'NONE',
        pl: 'None',
      },
    ];
    const cell: React.CSSProperties = {
      padding: 'var(--space-xs) var(--space-sm)',
      borderBottom: '1px solid var(--color-border-neutral-rest)',
      textAlign: 'left',
      fontSize: 'var(--text-font-size-sm)',
    };
    return (
      <table style={{ borderCollapse: 'collapse', minWidth: 560 }}>
        <thead>
          <tr>
            {['WO #', 'Title', 'Status', 'Priority'].map((h) => (
              <th
                key={h}
                style={{
                  ...cell,
                  color: 'var(--color-text-muted)',
                  fontWeight: 'var(--font-weight-medium)',
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={cell}>{r.id}</td>
              <td style={cell}>{r.title}</td>
              <td style={cell}>
                <StatusBadge kind="workOrder" value={r.status} label={r.s} />
              </td>
              <td style={cell}>
                <StatusBadge kind="priority" value={r.p} label={r.pl} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  },
};
