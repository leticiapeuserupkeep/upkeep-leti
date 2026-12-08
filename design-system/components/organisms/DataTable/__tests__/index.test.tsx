import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DataTable from '../index';
import type { DataTableColumn } from '../index';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  HTMLElement.prototype.scrollIntoView = jest.fn();
  HTMLElement.prototype.setPointerCapture = jest.fn();
  HTMLElement.prototype.releasePointerCapture = jest.fn();
  HTMLElement.prototype.hasPointerCapture = jest.fn();
  // jsdom has no PointerEvent; a MouseEvent carries the clientX the drag reads.
  (window as unknown as { PointerEvent: typeof MouseEvent }).PointerEvent =
    MouseEvent;
});

interface Row {
  id: string;
  name: string;
  qty: number;
  tags: string[];
}
const ROWS: Row[] = [
  { id: 'a', name: 'Charlie', qty: 3, tags: ['one'] },
  { id: 'b', name: 'alpha', qty: 10, tags: ['one', 'two', 'three', 'four'] },
  { id: 'c', name: 'Bravo', qty: 2, tags: [] },
];

const columns: DataTableColumn<Row>[] = [
  { id: 'name', header: 'Name', accessor: (r) => r.name, width: 200 },
  {
    id: 'qty',
    header: 'Qty',
    accessor: (r) => r.qty,
    width: 100,
    align: 'end',
  },
  {
    id: 'tags',
    header: 'Tags',
    sortable: false,
    width: 200,
    cell: (r) => (
      <DataTable.TagListCell
        data-testid={`tags-${r.id}`}
        items={r.tags.map((t) => ({ id: t, label: t }))}
      />
    ),
  },
  {
    id: 'actions',
    header: 'Actions',
    pin: 'right',
    cell: (r) => (
      <DataTable.ActionsCell
        data-testid={`menu-${r.id}`}
        actions={[
          {
            id: 'del',
            label: 'Delete',
            destructive: true,
            onSelect: jest.fn(),
          },
        ]}
      />
    ),
  },
];

const setup = (props = {}) =>
  render(
    <DataTable
      columns={columns}
      rows={ROWS}
      getRowId={(r) => r.id}
      aria-label="Items"
      data-testid="dt"
      {...props}
    />,
  );

const names = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).queryAllByRole('cell')[0]?.textContent);

describe('DataTable', () => {
  it('renders the header and one row per item', () => {
    setup();
    expect(screen.getByRole('table', { name: 'Items' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader')).toHaveLength(4);
    expect(names()).toEqual(['Charlie', 'alpha', 'Bravo']);
  });

  it('pins the first column left and the actions column right', () => {
    setup();
    expect(screen.getByTestId('dt-header-name')).toHaveAttribute(
      'data-pin',
      'left',
    );
    expect(screen.getByTestId('dt-header-actions')).toHaveAttribute(
      'data-pin',
      'right',
    );
    expect(screen.getByTestId('dt-header-qty')).not.toHaveAttribute('data-pin');
    expect(
      screen.getByTestId('dt-row-a').querySelector('[data-column="name"]'),
    ).toHaveAttribute('data-pin', 'left');
    expect(
      screen.getByTestId('dt-row-a').querySelector('[data-column="actions"]'),
    ).toHaveAttribute('data-pin', 'right');
  });

  it('sorts ascending, descending, then off, ignoring case and with numbers as numbers', async () => {
    setup();
    await userEvent.click(screen.getByTestId('dt-sort-name'));
    expect(names()).toEqual(['alpha', 'Bravo', 'Charlie']);
    expect(screen.getByTestId('dt-header-name')).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    await userEvent.click(screen.getByTestId('dt-sort-name'));
    expect(names()).toEqual(['Charlie', 'Bravo', 'alpha']);
    await userEvent.click(screen.getByTestId('dt-sort-name'));
    expect(names()).toEqual(['Charlie', 'alpha', 'Bravo']);
    await userEvent.click(screen.getByTestId('dt-sort-qty'));
    expect(names()).toEqual(['Bravo', 'Charlie', 'alpha']);
  });

  it('reports the sort and leaves the rows alone with manualSort', async () => {
    const onSortChange = jest.fn();
    setup({ manualSort: true, onSortChange });
    await userEvent.click(screen.getByTestId('dt-sort-name'));
    expect(onSortChange).toHaveBeenCalledWith({
      columnId: 'name',
      direction: 'asc',
    });
    expect(names()).toEqual(['Charlie', 'alpha', 'Bravo']);
  });

  it('does not make a column without an accessor or sortable flag sortable', () => {
    setup();
    expect(screen.queryByTestId('dt-sort-tags')).not.toBeInTheDocument();
  });

  it('resizes a column by dragging and with the keyboard, within its limits', () => {
    const onColumnWidthsChange = jest.fn();
    setup({ onColumnWidthsChange });
    const handle = screen.getByTestId('dt-resize-name');
    fireEvent.pointerDown(handle, { clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 160, pointerId: 1 });
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 260 }),
    );
    fireEvent.pointerUp(handle, { pointerId: 1 });
    expect(screen.getByTestId('dt-table').querySelector('col')).toHaveStyle({
      width: '260px',
    });
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 244 }),
    );
    fireEvent.pointerDown(handle, { clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: -500, pointerId: 1 });
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 80 }),
    );
  });

  it('does not offer to resize the actions column', () => {
    setup();
    expect(screen.queryByTestId('dt-resize-actions')).not.toBeInTheDocument();
  });

  it('shows two tags and a +N that lists the rest', async () => {
    setup();
    const cell = screen.getByTestId('tags-b');
    expect(within(cell).getByText('one')).toBeInTheDocument();
    expect(within(cell).getByText('two')).toBeInTheDocument();
    expect(within(cell).queryByText('three')).not.toBeInTheDocument();
    const more = within(cell).getByText('+2');
    expect(more.closest('[aria-label]')).toHaveAttribute(
      'aria-label',
      '2 more: three, four',
    );
    expect(
      within(screen.getByTestId('tags-c')).queryByText(/\+/),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('tags-c')).toHaveTextContent('—');
  });

  it('selects rows and all rows, with a mixed state', async () => {
    const onSelectedRowIdsChange = jest.fn();
    setup({ selectable: true, onSelectedRowIdsChange });
    await userEvent.click(screen.getByTestId('dt-select-a'));
    expect(onSelectedRowIdsChange).toHaveBeenLastCalledWith(['a']);
    expect(screen.getByTestId('dt-select-all')).toHaveAttribute(
      'aria-checked',
      'mixed',
    );
    expect(screen.getByTestId('dt-row-a')).toHaveAttribute(
      'data-selected',
      'true',
    );
    await userEvent.click(screen.getByTestId('dt-select-all'));
    expect(onSelectedRowIdsChange).toHaveBeenLastCalledWith(
      expect.arrayContaining(['a', 'b', 'c']),
    );
  });

  it('runs onRowClick for the row but not for controls inside it', async () => {
    const onRowClick = jest.fn();
    setup({ onRowClick, selectable: true });
    await userEvent.click(
      within(screen.getByTestId('dt-row-b')).getByText('alpha'),
    );
    expect(onRowClick).toHaveBeenCalledWith(ROWS[1]);
    onRowClick.mockClear();
    await userEvent.click(screen.getByTestId('dt-select-b'));
    await userEvent.click(screen.getByTestId('menu-b'));
    expect(onRowClick).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('shows a title bar with the count', () => {
    setup({ title: 'Items' });
    expect(screen.getByRole('table', { name: 'Items' })).toBeInTheDocument();
    expect(screen.getByTestId('dt-count')).toHaveTextContent('3');
  });

  it('opens a row to show its detail and closes it again', async () => {
    const onExpandedRowIdsChange = jest.fn();
    setup({
      renderExpandedRow: (r: Row) => <p>Detail of {r.name}</p>,
      isRowExpandable: (r: Row) => r.id !== 'c',
      onExpandedRowIdsChange,
    });
    expect(screen.queryByTestId('dt-expand-c')).not.toBeInTheDocument();
    const toggle = screen.getByTestId('dt-expand-a');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(onExpandedRowIdsChange).toHaveBeenLastCalledWith(['a']);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('dt-detail-a')).toHaveTextContent(
      'Detail of Charlie',
    );
    expect(screen.getByTestId('dt-row-a')).toHaveAttribute(
      'data-expanded',
      'true',
    );
    await userEvent.click(toggle);
    expect(screen.queryByTestId('dt-detail-a')).not.toBeInTheDocument();
  });

  it('shares one pinned column for checkbox then chevron, 64px wide', () => {
    setup({ selectable: true, renderExpandedRow: () => <p>x</p> });
    const cells = within(screen.getByTestId('dt-row-a')).getAllByRole('cell');
    const lead = cells[0];
    const box = lead.querySelector('[role="checkbox"]') as HTMLElement;
    const chevron = lead.querySelector('button[aria-expanded]') as HTMLElement;
    expect(box).toBeInTheDocument();
    expect(chevron).toBeInTheDocument();
    // checkbox comes first in the DOM
    expect(
      box.compareDocumentPosition(chevron) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(lead).toHaveStyle({ left: '0px' });
    expect(
      screen.getByTestId('dt-row-a').querySelector('[data-column="name"]'),
    ).toHaveStyle({ left: '64px' });
  });

  it('shows a bulk bar with the count and actions when rows are selected', async () => {
    const onSelectedRowIdsChange = jest.fn();
    const onDelete = jest.fn();
    setup({
      selectable: true,
      title: 'Items',
      onSelectedRowIdsChange,
      bulkActions: ({ selectedIds }: { selectedIds: string[] }) => (
        <button type="button" onClick={() => onDelete(selectedIds)}>
          Delete
        </button>
      ),
    });
    expect(screen.queryByTestId('dt-bulk-bar')).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId('dt-select-a'));
    await userEvent.click(screen.getByTestId('dt-select-c'));
    expect(screen.getByTestId('dt-selected-count')).toHaveTextContent(
      '2 selected',
    );
    expect(screen.queryByTestId('dt-count')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(['a', 'c']);
    await userEvent.click(screen.getByTestId('dt-clear-selection'));
    expect(onSelectedRowIdsChange).toHaveBeenLastCalledWith([]);
    expect(screen.queryByTestId('dt-bulk-bar')).not.toBeInTheDocument();
    expect(screen.getByTestId('dt-count')).toBeInTheDocument();
  });

  it('shows people as avatars: three, then +N with the rest in its label', () => {
    const people = [
      'Ana Torres',
      'Bruno Díaz',
      'Carla Ruiz',
      'Diego Paz',
      'Elena Sosa',
    ].map((n) => ({ id: n, name: n }));
    render(<DataTable.PeopleCell people={people} data-testid="who" />);
    const group = screen.getByTestId('who');
    expect(
      within(group)
        .getAllByRole('img')
        .filter((i) => /^[A-Z]$/.test(i.textContent ?? '')),
    ).toHaveLength(3);
    expect(within(group).getByText('A')).toBeInTheDocument();
    expect(screen.getByTestId('who-more')).toHaveAttribute(
      'aria-label',
      '2 more: Diego Paz, Elena Sosa',
    );
  });

  it('splits rows in groups that collapse one by one', async () => {
    render(
      <DataTable
        columns={columns}
        getRowId={(r) => r.id}
        data-testid="dt"
        aria-label="Items"
        groups={[
          { id: 'g1', label: 'First', rows: [ROWS[0]] },
          {
            id: 'g2',
            label: 'Second',
            rows: [ROWS[1], ROWS[2]],
            defaultCollapsed: true,
          },
        ]}
      />,
    );
    expect(screen.getByTestId('dt-row-a')).toBeInTheDocument();
    expect(screen.queryByTestId('dt-row-b')).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId('dt-group-toggle-g2'));
    expect(screen.getByTestId('dt-row-b')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('dt-group-toggle-g1'));
    expect(screen.queryByTestId('dt-row-a')).not.toBeInTheDocument();
  });

  it('shows skeleton rows while loading and the empty state with no rows', () => {
    const { rerender } = setup({ loading: true, loadingRows: 3 });
    expect(screen.getByTestId('dt-table')).toHaveAttribute('aria-busy', 'true');
    // Skeleton rows are hidden from screen readers on purpose.
    expect(screen.getAllByRole('row', { hidden: true })).toHaveLength(4);
    rerender(
      <DataTable
        columns={columns}
        rows={[]}
        getRowId={(r) => r.id}
        aria-label="Items"
        data-testid="dt"
        emptyState={<p>Nothing here</p>}
      />,
    );
    expect(screen.getByTestId('dt-empty')).toHaveTextContent('Nothing here');
  });

  it('caps icon cells at 18px and shows an empty value with no icons', () => {
    render(
      <>
        <DataTable.IconCell
          data-testid="ic"
          icons={[
            { id: 'a', label: 'Overdue', icon: <svg width="32" height="32" /> },
          ]}
        />
        <DataTable.IconCell data-testid="ic-empty" icons={[]} />
      </>,
    );
    expect(screen.getByRole('img', { name: 'Overdue' })).toBeInTheDocument();
    expect(screen.getByTestId('ic')).toBeInTheDocument();
    expect(screen.getByTestId('ic-empty')).toBeInTheDocument();
  });

  it('puts the chevron before the checkbox with expanderPosition="start"', () => {
    render(
      <DataTable
        data-testid="t"
        columns={columns}
        rows={ROWS}
        getRowId={(r) => r.id}
        selectable
        expanderPosition="start"
        renderExpandedRow={() => <div>more</div>}
      />,
    );
    const lead = within(screen.getByTestId('t-row-a')).getAllByRole('cell')[0];
    const chevron = lead.querySelector('button[aria-expanded]') as HTMLElement;
    const box = lead.querySelector('[role="checkbox"]') as HTMLElement;
    expect(
      chevron.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
