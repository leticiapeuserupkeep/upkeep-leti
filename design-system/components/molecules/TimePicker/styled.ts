import styled from 'styled-components';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Popover as PopoverPrimitive } from 'radix-ui';
import { floatingMotion } from '../../utilities/motion';

export const TriggerText = styled.span<{ $placeholder: boolean }>`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: ${({ $placeholder }: { $placeholder: boolean }) =>
    $placeholder ? 'var(--color-text-muted)' : 'var(--color-text-default)'};
`;

/** Same surface as the Date Picker panel. */
export const Panel = styled(PopoverPrimitive.Content)`
  box-sizing: border-box;
  z-index: var(--layer-popover);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding: var(--space-sm);
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-5);
  color: var(--color-text-default);
  font-family: inherit;
  outline: none;
  ${floatingMotion}
`;

export const Columns = styled.div`
  display: flex;
  gap: var(--space-md);
`;

export const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  width: 104px;

  & + & {
    padding-left: var(--space-md);
    border-left: 1px solid var(--color-border-neutral-base);
  }
`;

export const ColumnTitle = styled.span`
  padding: 0 var(--space-xs);
  font-size: var(--text-font-size-sm);
  line-height: 28px;
  font-weight: var(--font-weight-semibold);
`;

export const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-3xs);
  position: relative;
  height: 228px;
  overflow-y: auto;
  outline: none;
`;

export const Option = styled.button`
  all: unset;
  box-sizing: border-box;
  flex-shrink: 0;
  padding: var(--space-2xs-plus) var(--space-xs);
  border-radius: var(--radius-2xs);
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  cursor: pointer;
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    color var(--motion-duration-fast) var(--motion-ease-standard);

  &:hover {
    background-color: var(--color-background-subtle);
  }
  &:focus-visible {
    box-shadow: inset 0 0 0 1px var(--color-border-neutral-active);
  }
  /* The time now is semibold, like today in the calendar. */
  &[data-now] {
    font-weight: var(--font-weight-semibold);
  }
  /* Between from and to in a range: lightest blue, as in the calendar. */
  &[data-in-range] {
    background-color: var(--color-surface-accent-soft-rest);
  }
  /* Chosen time: light blue (soft active) with blue semibold text, same as the
     calendar; Done stays the one strong action. */
  &[aria-selected='true'] {
    background-color: var(--color-surface-accent-soft-active);
    color: var(--color-text-accent);
    font-weight: var(--font-weight-semibold);
  }
  &[aria-disabled='true'] {
    color: var(--color-text-soft);
    cursor: not-allowed;
    background-color: transparent;
  }
`;

export const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-xs);
  padding-top: var(--space-xs);
  border-top: 1px solid var(--color-border-neutral-base);
`;
