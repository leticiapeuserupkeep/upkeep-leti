import type { ReactNode } from 'react';

export interface ListToolbarProps {
  /** "142 results" at the left. */
  resultsLabel?: ReactNode;
  /** Right side, before the search: Sort, Columns. */
  children?: ReactNode;
  /** A `SearchField`: up to 240px wide, shrinks to 120px in a narrow bar. */
  search?: ReactNode;
  'aria-label'?: string;
  'data-testid'?: string;
}
