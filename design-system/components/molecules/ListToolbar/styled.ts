import styled from 'styled-components';

/** Light bar with a border above and below: the top of a list or table. */
export const Root = styled.div`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  min-width: 0;
  padding: var(--space-sm) var(--space-md);
  border-block: 1px solid var(--color-border-neutral-rest);
  background-color: var(--color-background-soft);
  font-family: inherit;
  color: var(--color-text-default);
`;

export const Results = styled.span`
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  font-weight: var(--text-font-weight-medium, 500);
  color: var(--color-text-default);
  white-space: nowrap;
`;

export const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  min-width: 0;
  margin-left: auto;
`;

/** The search takes up to 240px and shrinks (to 120px) when the bar is narrow. */
export const SearchSlot = styled.div`
  flex: 0 1 240px;
  /* Fixed width: it must not grow or shrink while typing (the clear button appears). */
  width: 240px;
  min-width: 120px;
  & > * {
    width: 100%;
  }
`;
