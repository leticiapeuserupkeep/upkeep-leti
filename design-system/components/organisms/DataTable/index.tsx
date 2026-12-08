import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { IconArrowUp } from 'design-system/icons/outlined';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import { Checkbox } from '../../atoms/Checkbox';
import { Button, IconButton } from '../../atoms/Button';
import { Badge } from '../../atoms/Badge';
import { Skeleton } from '../../atoms/Skeleton';
import {
  ActionsCell,
  EmptyValue,
  NumberCell,
  PeopleCell,
  ImageCell,
  IconCell,
  PriorityCell,
  TagListCell,
  TextCell,
  TwoLineCell,
} from './cells';
import {
  DEFAULT_LABELS,
  EXPAND_COLUMN_WIDTH,
  LEAD_COLUMN_WIDTH,
  SELECT_COLUMN_WIDTH,
} from './constants';
import {
  nextSort,
  sortRows,
  useColumnResize,
  useControllable,
  useDelayedUnmount,
  useLeavingItems,
} from './hooks';
import {
  BulkBar,
  BulkCount,
  Cell,
  Chevron,
  Empty,
  ExpandedCell,
  ExpandedRow,
  LeadInner,
  LeadSpacer,
  ExpandedInner,
  GroupCell,
  GroupInner,
  HeaderCell,
  HeaderInner,
  HeaderLabel,
  ResizeHandle,
  Root,
  Row,
  Scroller,
  SortButton,
  SortIcon,
  Table,
  Title,
  TitleActions,
  TitleBar,
  VisuallyHidden,
} from './styled';
import type {
  ColumnAlign,
  DataTableColumn,
  DataTableProps,
  DataTableSize,
  SortState,
} from './types';

/** Clicks on these inside a row do not count as a row click. */
const INTERACTIVE =
  'button, a, input, select, textarea, label, [role="checkbox"], [role="menuitem"], [data-row-click="ignore"]';

const alignOf = <T,>(c: DataTableColumn<T>): ColumnAlign =>
  c.align ?? (c.pin === 'right' ? 'end' : 'start');
const sortableOf = <T,>(c: DataTableColumn<T>) =>
  c.sortable ?? Boolean(c.accessor || c.sortFn);
const resizableOf = <T,>(c: DataTableColumn<T>) =>
  c.resizable ?? c.pin !== 'right';

/** Puts the chevron column before or after the checkbox column. */
const Ordered = ({
  first,
  select,
  expand,
}: {
  first: boolean;
  select: ReactNode;
  expand: ReactNode;
}) =>
  first ? (
    <>
      {expand}
      {select}
    </>
  ) : (
    <>
      {select}
      {expand}
    </>
  );

/**
 * The pinned lead columns: checkbox and chevron. When a table has both they
 * share one column (so they sit close together); alone, each keeps its own.
 */
const Lead = ({
  first,
  merged,
  Cell: C,
  cellProps,
  expandCellProps,
  selectLeft,
  expandLeft,
  select,
  expand,
}: {
  first: boolean;
  merged: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Cell: React.ComponentType<any>;
  cellProps: Record<string, unknown>;
  expandCellProps?: Record<string, unknown>;
  selectLeft: number;
  expandLeft: number;
  select: ReactNode;
  expand: ReactNode;
}) => {
  if (merged) {
    return (
      <C {...cellProps} data-select="" data-pin="left" style={{ left: 0 }}>
        <LeadInner>
          {first ? (
            <>
              {expand}
              {select}
            </>
          ) : (
            <>
              {select}
              {expand}
            </>
          )}
        </LeadInner>
      </C>
    );
  }
  return (
    <Ordered
      first={first}
      select={
        select ? (
          <C
            {...cellProps}
            data-select=""
            data-pin="left"
            style={{ left: selectLeft }}
          >
            {select}
          </C>
        ) : null
      }
      expand={
        expand ? (
          <C
            {...cellProps}
            {...expandCellProps}
            data-select=""
            data-pin="left"
            style={{ left: expandLeft }}
          >
            {expand}
          </C>
        ) : null
      }
    />
  );
};

/** The detail under an open row: fades in, and out when it closes. */
const DetailRow = ({
  show,
  testId,
  colSpan,
  size,
  width,
  children,
}: {
  show: boolean;
  testId?: string;
  colSpan: number;
  size: DataTableSize;
  width?: number;
  children: ReactNode;
}) => {
  const { mounted, leaving } = useDelayedUnmount(
    show,
    '--motion-duration-base',
  );
  if (!mounted) return null;
  return (
    <ExpandedRow data-testid={testId} data-leaving={leaving || undefined}>
      <ExpandedCell colSpan={colSpan}>
        <ExpandedInner $size={size} style={{ width }}>
          {children}
        </ExpandedInner>
      </ExpandedCell>
    </ExpandedRow>
  );
};

/**
 * Data table with the work order list look: a white card (1px border, radius
 * 8), 48px header and 60px rows (`size="md"` ✦), 1px row dividers, subtle gray
 * hover and neutral gray selected rows.
 *
 * - The first column stays in view when scrolling sideways (`pinFirstColumn`),
 *   and a column with `pin: 'right'` (the row "···" menu) stays at the right.
 * - Headers sort on click (asc → desc → off) and resize by dragging their right
 *   edge (or with the arrow keys on the handle). Widths can be saved with
 *   `columnWidths` / `onColumnWidthsChange`.
 * - `selectable` adds a pinned checkbox column with select all. With rows
 *   selected, a bar with the count and `bulkActions` replaces the title bar.
 * - `renderExpandedRow` lets a row open to show more information under it
 *   (chevron column after the checkbox).
 * - `title` adds a title bar with the count and actions; `groups` splits rows
 *   in collapsible sections.
 * - Cells: use `DataTable.TextCell` (ellipsis + tooltip), `TwoLineCell`,
 *   `TagListCell` (badges, tags or chips with "+N" and a tooltip),
 *   `PeopleCell` (avatars, 3 overlapped, then "+N"), `NumberCell` and
 *   `ActionsCell`.
 * - Loading shows Skeleton rows; no rows shows `emptyState`.
 */
export function DataTable<T>(props: DataTableProps<T>) {
  const {
    columns,
    rows: rowsProp,
    groups,
    getRowId,
    size = 'md',
    variant = 'surface',
    sort: sortProp,
    defaultSort = null,
    onSortChange,
    manualSort = false,
    selectable = false,
    selectedRowIds,
    defaultSelectedRowIds = [],
    onSelectedRowIdsChange,
    onRowClick,
    columnWidths,
    onColumnWidthsChange,
    pinFirstColumn = true,
    loading = false,
    loadingRows = 5,
    emptyState,
    maxHeight,
    renderExpandedRow,
    expanderPosition = 'after-select',
    isRowExpandable,
    expandedRowIds,
    defaultExpandedRowIds = [],
    onExpandedRowIdsChange,
    bulkActions,
    title,
    showCount,
    headerActions,
    'aria-label': ariaLabel,
    'data-testid': testId,
    className,
    style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const titleId = useId();

  const [sort, setSort] = useControllable<SortState | null>(
    sortProp,
    defaultSort,
    onSortChange,
  );
  const [selected, setSelected] = useControllable<string[]>(
    selectedRowIds,
    defaultSelectedRowIds,
    onSelectedRowIdsChange,
  );
  const [expanded, setExpanded] = useControllable<string[]>(
    expandedRowIds,
    defaultExpandedRowIds,
    onExpandedRowIdsChange,
  );
  const resize = useColumnResize(columns, columnWidths, onColumnWidthsChange);
  const [closedGroups, setClosedGroups] = useState<Set<string>>(
    () =>
      new Set(
        (groups ?? []).filter((g) => g.defaultCollapsed).map((g) => g.id),
      ),
  );

  // The visible width of the scroller: expanded detail stays that wide while scrolling sideways.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [viewWidth, setViewWidth] = useState<number | undefined>(undefined);
  const measure = useCallback(() => {
    const w = scrollerRef.current?.clientWidth;
    setViewWidth(w || undefined);
  }, []);
  useEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined' || !scrollerRef.current)
      return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(scrollerRef.current);
    return () => ro.disconnect();
  }, [measure]);

  // Sections to render: one unnamed section for plain rows.
  const sections = useMemo(() => {
    const list = groups ?? [
      { id: '', label: null as ReactNode, rows: rowsProp ?? [] },
    ];
    return list.map((g) => ({
      ...g,
      rows: manualSort ? g.rows : sortRows(g.rows, columns, sort),
    }));
  }, [groups, rowsProp, columns, sort, manualSort]);

  const allRows = sections.flatMap((s) => s.rows);
  const allIds = allRows.map(getRowId);
  const selectedSet = new Set(selected);
  const selectedIds = allIds.filter((id) => selectedSet.has(id));
  const selectedCount = selectedIds.length;
  const headerChecked =
    selectedCount === 0
      ? false
      : selectedCount === allIds.length
      ? true
      : 'indeterminate';
  const expandedSet = new Set(expanded);
  const hasExpand = Boolean(renderExpandedRow);

  // Pinning: checkbox and chevron columns, then the first column (plus any `pin: 'left'`), on the left.
  const leftPinned = new Set(
    columns
      .filter(
        (c, i) =>
          c.pin === 'left' || (pinFirstColumn && i === 0 && c.pin !== 'right'),
      )
      .map((c) => c.id),
  );
  const mergedLead = selectable && hasExpand;
  const selectW = selectable ? SELECT_COLUMN_WIDTH : 0;
  const expandW = hasExpand ? EXPAND_COLUMN_WIDTH : 0;
  const leadW = mergedLead ? LEAD_COLUMN_WIDTH : selectW + expandW;
  const expanderFirst = expanderPosition === 'start';
  const selectLeft = expanderFirst ? expandW : 0;
  const expandLeft = expanderFirst ? 0 : selectW;
  const leftOffsets: Record<string, number> = {};
  let offset = leadW;
  columns.forEach((c) => {
    if (leftPinned.has(c.id)) {
      leftOffsets[c.id] = offset;
      offset += resize.widths[c.id];
    }
  });
  const pinOf = (c: DataTableColumn<T>) =>
    c.pin === 'right' ? 'right' : leftPinned.has(c.id) ? 'left' : undefined;
  const totalWidth = columns.reduce(
    (sum, c) => sum + resize.widths[c.id],
    leadW,
  );
  const colCount =
    columns.length +
    (mergedLead ? 1 : (selectable ? 1 : 0) + (hasExpand ? 1 : 0));

  const toggleRow = (id: string, on: boolean) =>
    setSelected(
      on
        ? [...selected.filter((x) => x !== id), id]
        : selected.filter((x) => x !== id),
    );
  const toggleAll = (on: boolean) =>
    setSelected(
      on
        ? Array.from(new Set([...selected, ...allIds]))
        : selected.filter((x) => !allIds.includes(x)),
    );
  const clearSelection = () =>
    setSelected(selected.filter((x) => !allIds.includes(x)));
  const toggleExpanded = (id: string) =>
    setExpanded(
      expandedSet.has(id)
        ? expanded.filter((x) => x !== id)
        : [...expanded, id],
    );
  const toggleGroup = (id: string) =>
    setClosedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const onRowClickCapture =
    (row: T) => (e: MouseEvent<HTMLTableRowElement>) => {
      if (!onRowClick) return;
      if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
      onRowClick(row);
    };

  const pinStyle = (c: DataTableColumn<T>) =>
    leftPinned.has(c.id) && c.pin !== 'right'
      ? { left: leftOffsets[c.id] }
      : undefined;

  const renderRow = (row: T, rowIndex: number, leaving = false) => {
    const id = getRowId(row);
    const isSelected = selectedSet.has(id);
    const canExpand =
      hasExpand && (isRowExpandable ? isRowExpandable(row) : true);
    const isOpen = canExpand && expandedSet.has(id);
    return (
      <React.Fragment key={id}>
        <Row
          $clickable={Boolean(onRowClick)}
          data-selected={isSelected || undefined}
          data-expanded={isOpen || undefined}
          data-leaving={leaving || undefined}
          style={{ '--row-i': Math.min(rowIndex, 8) } as React.CSSProperties}
          data-testid={testId ? `${testId}-row-${id}` : undefined}
          onClick={onRowClickCapture(row)}
          aria-selected={selectable ? isSelected : undefined}
        >
          <Lead
            first={expanderFirst}
            merged={mergedLead}
            Cell={Cell}
            cellProps={{ $size: size, $align: 'center' }}
            selectLeft={selectLeft}
            expandLeft={expandLeft}
            select={
              selectable ? (
                <Checkbox
                  size="md"
                  checked={isSelected}
                  onCheckedChange={(v) => toggleRow(id, v === true)}
                  aria-label={labels.selectRow}
                  data-testid={testId ? `${testId}-select-${id}` : undefined}
                />
              ) : null
            }
            expand={
              hasExpand ? (
                <>
                  {canExpand ? (
                    <IconButton
                      variant="ghost"
                      intent="neutral"
                      size="sm"
                      tooltip={false}
                      aria-expanded={isOpen}
                      aria-label={
                        isOpen ? labels.collapseRow : labels.expandRow
                      }
                      onClick={() => toggleExpanded(id)}
                      icon={
                        <Chevron $open={isOpen}>
                          <IconChevronDownSmall />
                        </Chevron>
                      }
                      data-testid={
                        testId ? `${testId}-expand-${id}` : undefined
                      }
                    />
                  ) : (
                    <LeadSpacer />
                  )}
                </>
              ) : null
            }
          />
          {columns.map((c) => (
            <Cell
              key={c.id}
              $size={size}
              $align={alignOf(c)}
              data-pin={pinOf(c)}
              data-column={c.id}
              style={pinStyle(c)}
            >
              {c.cell ? (
                c.cell(row, rowIndex)
              ) : (
                <DefaultText value={c.accessor?.(row)} />
              )}
            </Cell>
          ))}
        </Row>
        {canExpand ? (
          <DetailRow
            show={isOpen && !leaving}
            testId={testId ? `${testId}-detail-${id}` : undefined}
            colSpan={colCount}
            size={size}
            width={viewWidth}
          >
            {renderExpandedRow!(row)}
          </DetailRow>
        ) : null}
      </React.Fragment>
    );
  };

  const renderSkeletonRows = () =>
    Array.from({ length: loadingRows }, (_, i) => (
      <Row key={`skeleton-${i}`} $clickable={false} aria-hidden>
        <Lead
          first={expanderFirst}
          merged={mergedLead}
          Cell={Cell}
          cellProps={{ $size: size, $align: 'center' }}
          selectLeft={selectLeft}
          expandLeft={expandLeft}
          select={
            selectable ? (
              <Skeleton shape="block" width={16} height={16} />
            ) : null
          }
          expand={hasExpand ? <LeadSpacer /> : null}
        />
        {columns.map((c) => (
          <Cell
            key={c.id}
            $size={size}
            $align={alignOf(c)}
            data-pin={pinOf(c)}
            style={pinStyle(c)}
          >
            <Skeleton width={c.pin === 'right' ? 24 : '70%'} />
          </Cell>
        ))}
      </Row>
    ));

  // Rows on screen (open sections only), with the ones that just left kept
  // for a moment so they fade out.
  const openItems = useMemo(
    () =>
      sections.flatMap((s) =>
        closedGroups.has(s.id)
          ? []
          : s.rows.map((r) => ({ row: r, section: s.id })),
      ),
    [sections, closedGroups],
  );
  const shownRows = useLeavingItems(openItems, (e) => getRowId(e.row));

  const isEmpty = !loading && allRows.length === 0;
  const count = allRows.length;
  const withCount = showCount ?? Boolean(title);
  const bulkActive = selectable && selectedCount > 0;

  const table = (
    <Scroller
      ref={scrollerRef}
      $maxHeight={typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight}
    >
      <Table
        $size={size}
        style={{ width: totalWidth }}
        aria-label={title ? undefined : ariaLabel}
        aria-labelledby={title ? titleId : undefined}
        aria-busy={loading || undefined}
        data-resizing={resize.resizingId ? 'true' : undefined}
        data-testid={testId ? `${testId}-table` : undefined}
      >
        <colgroup>
          {mergedLead ? (
            <col style={{ width: LEAD_COLUMN_WIDTH }} />
          ) : (
            <Ordered
              first={expanderFirst}
              select={
                selectable ? (
                  <col style={{ width: SELECT_COLUMN_WIDTH }} />
                ) : null
              }
              expand={
                hasExpand ? (
                  <col style={{ width: EXPAND_COLUMN_WIDTH }} />
                ) : null
              }
            />
          )}
          {columns.map((c) => (
            <col key={c.id} style={{ width: resize.widths[c.id] }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <Lead
              first={expanderFirst}
              merged={mergedLead}
              Cell={HeaderCell}
              cellProps={{ $size: size, $align: 'center', scope: 'col' }}
              expandCellProps={{ 'aria-label': labels.expandRow }}
              selectLeft={selectLeft}
              expandLeft={expandLeft}
              select={
                selectable ? (
                  <Checkbox
                    size="md"
                    checked={headerChecked}
                    disabled={allIds.length === 0}
                    onCheckedChange={(v) => toggleAll(v === true)}
                    aria-label={labels.selectAll}
                    data-testid={testId ? `${testId}-select-all` : undefined}
                  />
                ) : null
              }
              expand={hasExpand ? <LeadSpacer /> : null}
            />
            {columns.map((c) => {
              const active =
                sort?.columnId === c.id ? sort.direction : undefined;
              const align = alignOf(c);
              return (
                <HeaderCell
                  key={c.id}
                  $size={size}
                  $align={align}
                  scope="col"
                  data-pin={pinOf(c)}
                  style={pinStyle(c)}
                  aria-sort={
                    active === 'asc'
                      ? 'ascending'
                      : active === 'desc'
                      ? 'descending'
                      : sortableOf(c)
                      ? 'none'
                      : undefined
                  }
                  data-testid={testId ? `${testId}-header-${c.id}` : undefined}
                >
                  <HeaderInner $align={align}>
                    {c.hideHeader ? (
                      <VisuallyHidden>{c.header}</VisuallyHidden>
                    ) : sortableOf(c) ? (
                      <SortButton
                        type="button"
                        onClick={() => setSort(nextSort(sort, c.id))}
                        data-testid={
                          testId ? `${testId}-sort-${c.id}` : undefined
                        }
                      >
                        <HeaderLabel>{c.header}</HeaderLabel>
                        <SortIcon
                          $active={Boolean(active)}
                          aria-hidden
                          style={{
                            transform:
                              active === 'desc' ? 'rotate(180deg)' : undefined,
                          }}
                        >
                          <IconArrowUp />
                        </SortIcon>
                      </SortButton>
                    ) : (
                      <HeaderLabel>{c.header}</HeaderLabel>
                    )}
                  </HeaderInner>
                  {resizableOf(c) ? (
                    <ResizeHandle
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={`${labels.resizeColumn}: ${
                        typeof c.header === 'string' ? c.header : c.id
                      }`}
                      aria-valuenow={resize.widths[c.id]}
                      tabIndex={0}
                      data-active={resize.resizingId === c.id || undefined}
                      onPointerDown={resize.onPointerDown(c)}
                      onPointerMove={resize.onPointerMove(c)}
                      onPointerUp={resize.onPointerUp}
                      onPointerCancel={resize.onPointerUp}
                      onKeyDown={resize.onKeyDown(c)}
                      onClick={(e: MouseEvent<HTMLDivElement>) =>
                        e.stopPropagation()
                      }
                      data-testid={
                        testId ? `${testId}-resize-${c.id}` : undefined
                      }
                    />
                  ) : null}
                </HeaderCell>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading
            ? renderSkeletonRows()
            : sections.map((s) => {
                const open = !closedGroups.has(s.id);
                const groupRows = shownRows
                  .filter((e) => e.item.section === s.id)
                  .map((e, i) => renderRow(e.item.row, i, e.leaving));
                if (!groups)
                  return (
                    <React.Fragment key="rows">{groupRows}</React.Fragment>
                  );
                return (
                  <React.Fragment key={s.id}>
                    <tr
                      data-testid={
                        testId ? `${testId}-group-${s.id}` : undefined
                      }
                    >
                      <GroupCell $size={size} colSpan={colCount}>
                        <GroupInner $size={size}>
                          <IconButton
                            variant="ghost"
                            intent="neutral"
                            size="sm"
                            tooltip={false}
                            aria-expanded={open}
                            aria-label={open ? labels.collapse : labels.expand}
                            onClick={() => toggleGroup(s.id)}
                            icon={
                              <Chevron $open={open}>
                                <IconChevronDownSmall />
                              </Chevron>
                            }
                            data-testid={
                              testId
                                ? `${testId}-group-toggle-${s.id}`
                                : undefined
                            }
                          />
                          <span>{s.label}</span>
                          <Badge variant="soft" intent="neutral" size="xs">
                            {s.rows.length}
                          </Badge>
                        </GroupInner>
                      </GroupCell>
                    </tr>
                    {groupRows}
                  </React.Fragment>
                );
              })}
        </tbody>
      </Table>
      {isEmpty && emptyState ? (
        <Empty data-testid={testId ? `${testId}-empty` : undefined}>
          {emptyState}
        </Empty>
      ) : null}
    </Scroller>
  );

  return (
    <Root
      $variant={variant}
      className={className}
      style={style}
      data-size={size}
      data-testid={testId}
    >
      {bulkActive ? (
        <BulkBar
          $size={size}
          role="status"
          data-testid={testId ? `${testId}-bulk-bar` : undefined}
        >
          <BulkCount
            data-testid={testId ? `${testId}-selected-count` : undefined}
          >
            {labels.selectedCount(selectedCount)}
          </BulkCount>
          <TitleActions>
            {typeof bulkActions === 'function'
              ? bulkActions({ selectedIds, clearSelection })
              : bulkActions}
            <Button
              variant="ghost"
              intent="neutral"
              size="sm"
              onClick={clearSelection}
              data-testid={testId ? `${testId}-clear-selection` : undefined}
            >
              {labels.clearSelection}
            </Button>
          </TitleActions>
        </BulkBar>
      ) : title ? (
        <TitleBar $size={size}>
          <Title id={titleId}>{title}</Title>
          {withCount && !loading ? (
            <Badge
              variant="soft"
              intent="neutral"
              size="xs"
              data-testid={testId ? `${testId}-count` : undefined}
            >
              {count}
            </Badge>
          ) : null}
          {headerActions ? <TitleActions>{headerActions}</TitleActions> : null}
        </TitleBar>
      ) : null}
      {table}
    </Root>
  );
}

/** Plain value for columns without a `cell`: text with ellipsis + tooltip. */
const DefaultText = ({ value }: { value: unknown }) => {
  if (value == null || value === '') return <EmptyValue />;
  if (value instanceof Date)
    return <TextCell>{value.toLocaleDateString()}</TextCell>;
  return <TextCell>{String(value)}</TextCell>;
};

DataTable.TextCell = TextCell;
DataTable.TwoLineCell = TwoLineCell;
DataTable.TagListCell = TagListCell;
DataTable.PeopleCell = PeopleCell;
DataTable.ImageCell = ImageCell;
DataTable.IconCell = IconCell;
DataTable.PriorityCell = PriorityCell;
DataTable.NumberCell = NumberCell;
DataTable.ActionsCell = ActionsCell;
DataTable.EmptyValue = EmptyValue;

export {
  ActionsCell,
  EmptyValue,
  NumberCell,
  PeopleCell,
  TagListCell,
  TextCell,
  TwoLineCell,
};
export * from './constants';
export type * from './types';
export type {
  PeopleCellProps,
  ImageCellProps,
  IconCellProps,
  PriorityCellProps,
  IconCellItem,
  RowAction,
  TagItem,
  TagListCellProps,
} from './cells';
export default DataTable;
