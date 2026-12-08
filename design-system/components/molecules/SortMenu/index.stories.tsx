import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ListToolbar } from '../ListToolbar';
import { SortMenu } from './index';
import type { SortValue } from './types';

const meta: Meta<typeof SortMenu> = {
  title: 'Components/Molecules/SortMenu',
  component: SortMenu,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Sort button for a list toolbar. The menu lists the fields; the order changes **on the same row**:',
          '',
          '- 1st click on a field: sorted descending, arrow down at the right of the row.',
          '- 2nd click: ascending, arrow up.',
          '- 3rd click: not sorted.',
          '',
          'Picking another field starts it at descending. The menu stays open to follow the cycle. It only draws: the sort state stays with the screen.',
        ].join('\n'),
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof SortMenu>;

const OPTIONS = [
  { value: 'wo', label: 'WO #' },
  { value: 'title', label: 'Work order title' },
  { value: 'description', label: 'Description' },
  { value: 'due', label: 'Due date' },
  { value: 'start', label: 'Start date' },
  { value: 'status', label: 'Status' },
];

export const Default: Story = {
  render: () => {
    const [sort, setSort] = useState<SortValue>({
      key: 'due',
      direction: 'desc',
    });
    return <SortMenu options={OPTIONS} value={sort} onValueChange={setSort} />;
  },
};

export const InListToolbar: Story = {
  render: () => {
    const [sort, setSort] = useState<SortValue>(null);
    return (
      <ListToolbar resultsLabel="142 results">
        <SortMenu options={OPTIONS} value={sort} onValueChange={setSort} />
      </ListToolbar>
    );
  },
};
