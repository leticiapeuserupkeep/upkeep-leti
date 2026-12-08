import styled, { css } from 'styled-components';
import { CELL_ICON_MAX, DATA_TABLE_SIZE } from './constants';
import type { ColumnAlign, DataTableSize } from './types';

type SizeProps = { $size: DataTableSize };

const JUSTIFY: Record<ColumnAlign, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
};

/** The card: white, 1px border, radius 8 (Figma Table › Surface ✦). */
export const Root = styled.section<{ $variant: 'surface' | 'ghost' }>`
  box-sizing: border-box;
  animation: table-in var(--motion-duration-base) var(--motion-ease-out);

  @keyframes table-in {
    from {
      opacity: 0;
    }
  }
  display: flex;
  flex-direction: column;
  min-width: 0;
  color: var(--color-text-default);
  font-family: inherit;
  ${({ $variant }: { $variant: 'surface' | 'ghost' }) =>
    $variant === 'surface'
      ? css`
          border: 1px solid var(--color-border-neutral-rest);
          border-radius: var(--radius-xs);
          background-color: var(--color-surface-panel);
          overflow: hidden;
        `
      : ''}
`;

export const TitleBar = styled.div<SizeProps>`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  min-height: ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].header}px;
  padding: 0 ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].paddingX};
  border-bottom: 1px solid var(--color-border-neutral-rest);
  animation: bar-in var(--motion-duration-base) var(--motion-ease-out);

  @keyframes bar-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }
`;

/** Replaces the title bar while rows are selected: count, bulk actions, clear. */
export const BulkBar = styled(TitleBar)`
  background-color: var(--color-surface-neutral-soft-rest);
  animation: bulk-bar-in var(--motion-duration-base) var(--motion-ease-out);

  @keyframes bulk-bar-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }
`;

export const BulkCount = styled.span`
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  font-weight: var(--font-weight-semibold);
  white-space: nowrap;
`;

export const Title = styled.h3`
  margin: 0;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  font-weight: var(--font-weight-semibold);
`;

export const TitleActions = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  margin-left: auto;
`;

export const Scroller = styled.div<{ $maxHeight?: string }>`
  position: relative;
  min-width: 0;
  overflow: auto;
  max-height: ${({ $maxHeight }: { $maxHeight?: string }) =>
    $maxHeight ?? 'none'};
  overscroll-behavior-x: contain;
`;

export const Table = styled.table<SizeProps>`
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 100%;
  font-size: ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].fontSize};
  line-height: ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].lineHeight};

  /* While a column is resized nothing else reacts to the pointer. */
  &[data-resizing='true'] {
    cursor: col-resize;
    user-select: none;
  }
`;

const pinned = css`
  &[data-pin='left'] {
    position: sticky;
  }
  &[data-pin='right'] {
    position: sticky;
    right: 0;
  }
`;

export const HeaderCell = styled.th<SizeProps & { $align: ColumnAlign }>`
  box-sizing: border-box;
  position: sticky;
  top: 0;
  z-index: 2;
  height: ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].header}px;
  padding: 0 ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].paddingX};
  border-bottom: 1px solid var(--color-border-neutral-rest);
  background-color: var(--color-surface-panel);
  font-weight: var(--font-weight-semibold);
  text-align: ${({ $align }: { $align: ColumnAlign }) =>
    $align === 'center' ? 'center' : $align === 'end' ? 'right' : 'left'};
  white-space: nowrap;
  vertical-align: middle;
  ${pinned}

  &[data-pin] {
    z-index: 3;
  }
  &[data-select] {
    padding: 0;
    text-align: center;
  }
`;

export const HeaderInner = styled.div<{ $align: ColumnAlign }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $align }: { $align: ColumnAlign }) => JUSTIFY[$align]};
  min-width: 0;
`;

/** The label for screen readers only: 1px, so it never adds to the table's scrollable width. */
export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;

export const HeaderLabel = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
`;

/**
 * The header label as a button when the column sorts. Its click area covers
 * the whole header cell (the cell is positioned), and it has no hover
 * background: only the sort arrow appears.
 */
export const SortButton = styled.button`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2xs);
  min-width: 0;
  max-width: 100%;
  cursor: pointer;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  &:focus-visible::after {
    box-shadow: inset var(--control-ring-focus);
  }
`;

export const SortIcon = styled.span<{ $active: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  width: var(--size-xs);
  height: var(--size-xs);
  color: ${({ $active }: { $active: boolean }) =>
    $active ? 'var(--color-icon-default)' : 'var(--color-icon-muted)'};
  opacity: ${({ $active }: { $active: boolean }) => ($active ? 1 : 0)};
  transition: opacity var(--motion-duration-fast) var(--motion-ease-standard),
    transform var(--motion-duration-base) var(--motion-ease-standard);

  ${HeaderCell}:hover &,
  ${SortButton}:focus-visible & {
    opacity: 1;
  }
  & > svg {
    width: 100%;
    height: 100%;
  }
`;

/** Drag the right edge of a header to resize; the line shows on hover and while dragging. */
export const ResizeHandle = styled.div`
  position: absolute;
  top: 0;
  right: 0; /* fully inside its own header: the next header paints above any overlap */
  bottom: 0;
  z-index: 1;
  width: 8px;
  cursor: col-resize;
  touch-action: none;
  outline: none;

  &::after {
    content: '';
    position: absolute;
    top: 25%;
    bottom: 25%;
    right: 0;
    width: 2px;
    border-radius: 1px;
    background-color: var(--color-border-accent-strong-rest);
    opacity: 0;
    transition: opacity var(--motion-duration-fast) var(--motion-ease-standard);
  }
  ${HeaderCell}:hover > &::after,
  &:focus-visible::after,
  &[data-active='true']::after {
    opacity: 1;
  }
  &[data-active='true']::after {
    top: 0;
    bottom: 0;
  }
`;

export const Row = styled.tr<{ $clickable: boolean }>`
  cursor: ${({ $clickable }: { $clickable: boolean }) =>
    $clickable ? 'pointer' : 'default'};

  & > td {
    transition: background-color var(--motion-duration-base)
      var(--motion-ease-standard);
  }
  &:hover > td {
    background-color: var(--color-background-subtle);
  }
  /* Selected rows are neutral gray (blue is for actions). */
  &[data-selected='true'] > td {
    background-color: var(--color-surface-neutral-soft-rest);
  }
  &:last-child > td {
    border-bottom-color: transparent;
  }

  /* Rows slide in and fade when they appear (first render, filters, opened
     groups), one after another, and fade out the same way. Opacity and a few
     px of movement only. */
  & > td {
    animation: row-in var(--motion-duration-slow) var(--motion-ease-out) both;
    animation-delay: calc(var(--row-i, 0) * var(--motion-duration-fast) / 5);
  }
  &[data-leaving='true'] {
    pointer-events: none;
  }
  &[data-leaving='true'] > td {
    animation: row-out var(--motion-duration-base) var(--motion-ease-in) both;
    animation-delay: 0ms;
  }
  @keyframes row-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }
  @keyframes row-out {
    to {
      opacity: 0;
      transform: translateY(-6px);
    }
  }
`;

export const Cell = styled.td<SizeProps & { $align: ColumnAlign }>`
  box-sizing: border-box;
  height: ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].row}px;
  padding: 0 ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].paddingX};
  border-bottom: 1px solid var(--color-border-neutral-rest);
  background-color: var(--color-surface-panel);
  text-align: ${({ $align }: { $align: ColumnAlign }) =>
    $align === 'center' ? 'center' : $align === 'end' ? 'right' : 'left'};
  vertical-align: middle;
  overflow: hidden;
  ${pinned}

  /* Inline content (status, avatars, tags, images) centers on the row. */
  & > * {
    vertical-align: middle;
  }

  &[data-pin] {
    z-index: 1;
  }
  &[data-select] {
    padding: 0;
    text-align: center;
  }
`;

/** Section header row (groups): light gray, chevron, label, count. */
export const GroupCell = styled.td<SizeProps>`
  box-sizing: border-box;
  height: ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].header}px;
  padding: 0;
  border-bottom: 1px solid var(--color-border-neutral-rest);
  background-color: var(--color-background-subtle);
`;

export const GroupInner = styled.div<SizeProps>`
  position: sticky;
  left: 0;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: fit-content;
  height: ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].header}px;
  gap: var(--space-xs);
  padding: 0 ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].paddingX};
  font-weight: var(--font-weight-medium);
`;

export const Chevron = styled.span<{ $open: boolean }>`
  display: inline-flex;
  transform: rotate(
    ${({ $open }: { $open: boolean }) => ($open ? '0deg' : '-90deg')}
  );
  transition: transform var(--motion-duration-base) var(--motion-ease-standard);
`;

export const Empty = styled.div`
  padding: var(--space-xl) var(--space-md);
`;

/** Detail row under an expanded row. The content stays in view (sticky) while the table scrolls sideways. */
export const ExpandedRow = styled.tr`
  &[data-leaving='true'] {
    pointer-events: none;
  }
  &[data-leaving='true'] > td {
    animation: detail-out var(--motion-duration-base) var(--motion-ease-in)
      forwards;
  }
  @keyframes detail-out {
    to {
      opacity: 0;
    }
  }
`;

export const ExpandedCell = styled.td`
  box-sizing: border-box;
  padding: 0;
  border-bottom: 1px solid var(--color-border-neutral-rest);
  background-color: var(--color-background-subtle);
`;

export const ExpandedInner = styled.div<SizeProps>`
  position: sticky;
  left: 0;
  box-sizing: border-box;
  max-width: 100%;
  padding: var(--space-sm)
    ${({ $size }: SizeProps) => DATA_TABLE_SIZE[$size].paddingX} var(--space-md);
  animation: expanded-in var(--motion-duration-slow) var(--motion-ease-out);

  @keyframes expanded-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }
`;

/** Icons in a cell: 18px at most, whatever size the icon asks for. */
export const IconRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);

  & > * {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: ${CELL_ICON_MAX}px;
    height: ${CELL_ICON_MAX}px;
    flex-shrink: 0;
  }
  & svg {
    max-width: ${CELL_ICON_MAX}px;
    max-height: ${CELL_ICON_MAX}px;
  }
`;

/** Checkbox and chevron side by side in the shared lead column. */
export const LeadInner = styled.span`
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  vertical-align: middle;
`;

/** Keeps the checkbox aligned in rows without a chevron. */
export const LeadSpacer = styled.span`
  display: inline-block;
  flex-shrink: 0;
  width: var(--control-height-sm);
  height: var(--control-height-sm);
`;
