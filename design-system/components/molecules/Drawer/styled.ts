import styled from 'styled-components';
import { Accordion } from '../Accordion';
import { Drawer as DrawerBase } from '../Dialog';

/**
 * Detail header: a tinted bar with "View full size" and the close on top, a row
 * with the title (or the record id), the status and the actions, the description,
 * the tabs underneath. Full width of the panel, with the line under it.
 */
export const DetailHeaderRoot = styled.div.attrs({
  'data-drawer-detail-header': '',
})<{ $line: boolean }>`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-bottom: ${({ $line }: { $line: boolean }) =>
    $line ? '1px solid var(--color-border-neutral-base)' : '0'};
`;

/** Top bar: subtle background (like the footer), 8px above and below, 12px at the sides, "View full size" left, close right. */
export const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2xs);
  padding: var(--space-xs) var(--space-sm);
  background-color: var(--color-background-subtle);
`;

/** Title or record id (left), status and actions (right): 12px above and below, 20px at the sides. */
export const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-lg);
`;

export const TitleText = styled.h2`
  margin: 0;
  min-width: 0;
  font-size: var(--text-font-size-xl);
  line-height: var(--text-line-height-xl);
  font-weight: 600;
  color: var(--color-text-default);
`;

/** The title in the bar: takes the free width and truncates. */
export const BarTitle = styled(TitleText)`
  flex: 1 1 auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

/** Small record id ("WO 234") in the bar, when the title goes below. */
export const Overline = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  font-weight: 500;
  color: var(--color-text-default);
`;

/** 1px line, 16px tall, between two groups of the same row. */
export const Rule = styled.span.attrs({ 'aria-hidden': true })`
  flex-shrink: 0;
  align-self: center;
  width: 1px;
  height: 16px;
  background-color: var(--color-border-neutral-base);
`;

/** Actions on the right of the bar. */
export const RowActions = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
`;

/**
 * Mount point at the top of the body: the title and description scroll away with
 * the content, the tabs stay (sticky) under the fixed bar. It takes back the
 * body's side padding and its 4px of top padding.
 */
export const ScrollTop = styled.div`
  /* No box of its own: the sticky tabs must stick against the body, not this wrapper. */
  display: contents;
  & > * {
    margin-inline: calc(var(--dialog-inset) * -1);
  }
  & > :first-child {
    margin-block-start: calc(var(--space-2xs) * -1);
  }
`;

/** Title (record id mode) and description: 20px of padding, 4px between them. */
export const DescriptionInner = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  padding: var(--space-lg);
`;

export const DescriptionText = styled.p<{ $clamped?: boolean }>`
  margin: 0;
  min-width: 0;
  /* Three lines at most until "Show more". */
  ${({ $clamped }: { $clamped?: boolean }) =>
    $clamped
      ? `display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;`
      : ''}
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  color: var(--color-text-subtle);
`;

export const StatusCell = styled.div`
  flex-shrink: 0;
`;

/** Tabs row: sticky at the top of the body, the line under it is the header's line. */
export const TabsSlot = styled.div`
  position: sticky;
  /* The body has 4px of padding above: stick over it so nothing shows through. */
  top: calc(var(--space-2xs) * -1);
  z-index: 1;
  padding-inline: var(--space-lg);
  background-color: var(--color-background-base);
  border-bottom: 1px solid var(--color-border-neutral-base);
`;

/**
 * Sections: title row with a chevron, a line between each one. Full-width
 * rows, so no rounded corners (item, header and its hover area).
 */
export const SectionsRoot = styled(Accordion.Root)`
  /* Full width: the body's side padding is taken back; 20px above (4 + 16). */
  width: calc(100% + var(--dialog-inset) * 2);
  margin-inline: calc(var(--dialog-inset) * -1);
  margin-block-start: var(--space-md);

  /* The hover paints the whole row; the title lines up with the content (20px). */
  & > * > h3 {
    padding-inline: var(--space-lg);
  }
  /* Content of an open section: 20px above and at the sides, 60px below. */
  & [role='region'] > * {
    padding: var(--space-lg) var(--space-lg) var(--space-wide);
  }
  & > * {
    border-radius: 0;
    /* Jumping to a section stops under the sticky tabs (41px). */
    scroll-margin-top: 45px;
  }
  & > * + * {
    border-top: 1px solid var(--color-border-neutral-base);
  }
  & > * > h3,
  & > * > h3 > button::after {
    border-radius: 0;
  }
`;

/** Label / value rows, no card: a line between rows, 20px at the sides (from the section). */
export const PropertiesRoot = styled.dl`
  /* The rows bring their own 16px above and below: the section's 20px stays 20px. */
  margin: calc(var(--space-md) * -1) 0;
  /* Labels are at least 140px and grow with the longest one; every row shares the columns. */
  display: grid;
  grid-template-columns: minmax(140px, max-content) minmax(0, 1fr);
  column-gap: var(--space-md);
`;

export const PropertyRow = styled.div`
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: center;
  min-height: 52px;
  padding-block: var(--space-md);
  box-sizing: border-box;

  & + & {
    border-top: 1px solid var(--color-border-neutral-base);
  }
`;

export const PropertyLabel = styled.dt`
  margin: 0;
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
`;

export const PropertyValue = styled.dd`
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  color: var(--color-text-default);
`;

/** A group of buttons in the bar (Previous | Next, or the right-hand actions). */
export const PagerGroup = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
`;

/** Previous / Next bar: subtle background, 8px of padding on every side. */
export const PagerBar = styled(DrawerBase.Footer)`
  && {
    padding: var(--space-xs);
    background-color: var(--color-background-subtle);
  }
`;

/** "Show more" / "Show less" under a long description. */
export const DescriptionToggle = styled.div`
  align-self: flex-start;
  /* The ghost button has 8px of side padding: pull it back so the label lines up with the text. */
  margin-inline-start: calc(var(--space-xs) * -1);
  margin-block-start: var(--space-2xs);
`;
