import styled from 'styled-components';
import { Button } from '../../atoms/Button';

export const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  min-width: 0;
  /* No background; padding lines it up with ListToolbar. */
  padding: var(--space-sm) var(--space-md);
  box-sizing: border-box;
  font-family: inherit;
  color: var(--color-text-default);
`;

export const FilterRow = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  min-width: 0;
`;

export const Divider = styled.span`
  align-self: stretch;
  width: 1px;
  margin: var(--space-2xs) 0;
  flex-shrink: 0;
  background-color: var(--color-border-neutral-rest);
`;

/**
 * The chips scroll sideways when they do not fit, with the scrollbar hidden.
 * The small padding keeps focus rings from being clipped.
 */
export const Chips = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  min-width: 0;
  flex: 0 1 auto;
  margin: calc(var(--space-2xs) * -1);
  padding: var(--space-2xs);
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  margin-left: auto;
  flex-shrink: 0;
`;

/**
 * Outline gray Button for a filter. At rest (nothing chosen) its text and
 * icon are muted; chosen, hovered or open they read in the default color.
 */
export const FilterButton = styled(Button)`
  &&[data-rest='true']:not(:disabled):not(:hover):not([data-state='open']) {
    color: var(--color-text-muted);
  }
`;
