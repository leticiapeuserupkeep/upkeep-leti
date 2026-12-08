import React from 'react';
import { Controls, Results, Root, SearchSlot } from './styled';
import type { ListToolbarProps } from './types';

/**
 * The top bar of a list or table: results count at the left; Sort, Columns
 * and Search at the right. Light background with a border above and below.
 * It only draws: the controls and their state stay with the screen. Use it
 * alone or above a `FilterBar`.
 *
 * @example
 * <ListToolbar resultsLabel="142 results">
 *   <SortMenu options={options} value={sort} onValueChange={setSort} />
 * </ListToolbar>
 *
 * // with search: <ListToolbar search={<SearchField ... />} ...>
 */
export const ListToolbar = ({
  resultsLabel,
  children,
  search,
  'aria-label': ariaLabel = 'List toolbar',
  'data-testid': testId,
}: ListToolbarProps) => (
  <Root role="group" aria-label={ariaLabel} data-testid={testId}>
    {resultsLabel ? (
      <Results data-testid={testId ? `${testId}-results` : undefined}>
        {resultsLabel}
      </Results>
    ) : null}
    {children || search ? (
      <Controls>
        {children}
        {search ? <SearchSlot>{search}</SearchSlot> : null}
      </Controls>
    ) : null}
  </Root>
);

export type { ListToolbarProps } from './types';
export default ListToolbar;
