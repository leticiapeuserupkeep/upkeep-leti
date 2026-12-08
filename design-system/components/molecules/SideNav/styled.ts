import styled from 'styled-components';

export const Root = styled.nav<{ $minimized: boolean }>`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: ${({ $minimized }: { $minimized: boolean }) =>
    $minimized ? '56px' : '280px'};
  height: 100%;
  background-color: var(--color-background-medium);
  border-right: 1px solid var(--color-border-neutral-base);
  color: var(--color-text-default);
  transition: width var(--motion-duration-base) var(--motion-ease-standard);
`;

export const Header = styled.div<{ $minimized: boolean }>`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-xl);
  padding: var(--space-md);
  ${({ $minimized }: { $minimized: boolean }) =>
    $minimized
      ? `flex-direction: column-reverse; justify-content: center; gap: var(--space-xs); padding: var(--space-md) var(--space-xs); border-bottom: 1px solid var(--color-border-neutral-base);`
      : ''}
`;

export const Trailing = styled.div<{ $minimized: boolean }>`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  ${({ $minimized }: { $minimized: boolean }) =>
    $minimized ? 'flex-direction: column-reverse;' : ''}
`;

export const Scroll = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  padding: var(--space-xs);
  overflow-y: auto;
`;

export const Group = styled.div`
  display: flex;
  flex-direction: column;
`;

/** Group title row: 28px, capitals, muted, with an optional tag and a chevron. */
export const GroupHeader = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-xs) var(--space-xs) var(--space-2xs);
`;

export const GroupTitle = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-transform: uppercase;
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  letter-spacing: 0.02em;
  color: var(--color-text-muted);
`;

export const Toggle = styled.button`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: var(--radius-2xs);
  color: var(--color-text-muted);
  cursor: pointer;

  & svg {
    width: 16px;
    height: 16px;
    transition: transform var(--motion-duration-base)
      var(--motion-ease-standard);
  }
  &[aria-expanded='false'] svg {
    transform: rotate(180deg);
  }
  &:focus-visible {
    outline: 2px solid var(--color-border-accent-rest);
    outline-offset: 1px;
  }
`;

export const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
`;

/** One page link: 32px, icon + label, dot or badge at the right. */
export const Row = styled.a`
  all: unset;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  width: 100%;
  height: var(--control-height-md);
  padding: 0 var(--space-xs);
  border-radius: var(--radius-2xs);
  cursor: pointer;
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  color: var(--color-text-default);
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-out);

  /* The bar is slate-3: hover is one step darker, the current page two. */
  &:hover {
    background-color: var(--slate-4);
  }
  &[aria-current='page'] {
    background-color: var(--color-surface-neutral-soft-hover);
  }
  &[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }
  &:focus-visible {
    outline: 2px solid var(--color-border-accent-rest);
    outline-offset: -2px;
  }
  & > svg {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
    color: var(--color-icon-default);
  }
`;

export const RowLabel = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

/** Minimized: one square per group. */
export const GroupIcon = styled(Row)`
  justify-content: center;
  width: 100%;
  padding: 0;
`;

export const Footer = styled.div<{ $minimized: boolean }>`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-xs) var(--space-sm) var(--space-sm);
  ${({ $minimized }: { $minimized: boolean }) =>
    $minimized
      ? `flex-direction: column-reverse; padding: var(--space-sm) var(--space-xs); border-top: 1px solid var(--color-border-neutral-base); & > div { flex-direction: column; }`
      : ''}
`;

export const SetupSlot = styled.div<{ $minimized: boolean }>`
  flex-shrink: 0;
  padding: 0 var(--space-xs) var(--space-xs);
  ${({ $minimized }: { $minimized: boolean }) =>
    $minimized ? 'display: flex; justify-content: center;' : ''}
`;

/** Card-like button: white with a border; solid blue when its page is current. */
export const SetupButton = styled.button`
  all: unset;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-xs);
  width: 100%;
  height: var(--control-height-lg);
  padding: 0 var(--space-sm);
  border: 1px solid var(--color-border-neutral-base);
  border-radius: var(--radius-xs);
  background-color: var(--color-background-base);
  color: var(--color-text-default);
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-out);

  &:hover {
    background-color: var(--color-surface-neutral-soft-rest);
  }
  &[aria-current='page'] {
    border-color: transparent;
    background-color: var(--color-surface-accent-strong-rest);
    color: var(--color-text-keep-white);
  }
  &:focus-visible {
    outline: 2px solid var(--color-border-accent-rest);
    outline-offset: 2px;
  }
`;

export const SetupMini = styled(SetupButton)`
  width: var(--control-height-lg);
  padding: 0;
  justify-content: center;
  border-radius: 50%;
`;

export const Ring = styled.svg`
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  transform: rotate(-90deg);

  & circle {
    fill: none;
    stroke-width: 2.5;
  }
  & .track {
    stroke: var(--color-border-neutral-base);
  }
  & .bar {
    stroke: var(--color-surface-accent-strong-rest);
    stroke-linecap: round;
    transition: stroke-dashoffset var(--motion-duration-base)
      var(--motion-ease-standard);
  }
  [aria-current='page'] > & .track {
    stroke: rgb(255 255 255 / 35%);
  }
  [aria-current='page'] > & .bar {
    stroke: var(--color-text-keep-white);
  }
`;

export const AccountSlot = styled.div<{ $minimized: boolean }>`
  flex-shrink: 0;
  padding: 0 var(--space-xs) var(--space-xs);
  ${({ $minimized }: { $minimized: boolean }) =>
    $minimized ? 'display: flex; justify-content: center;' : ''}
`;

/**
 * Multi-account button, as the site switcher card (DES-586): white card with a
 * border, the account's avatar, name (12px semibold) and detail (10px muted),
 * and a chevron drawn like a ghost icon button. Hover or open: blue border.
 */
export const AccountButton = styled.button`
  all: unset;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  width: 100%;
  padding: var(--space-xs);
  border: 1px solid var(--color-border-neutral-base);
  border-radius: var(--radius-xs);
  background-color: var(--color-panel-solid);
  cursor: pointer;
  transition: border-color var(--motion-duration-fast) var(--motion-ease-out);

  &:hover,
  &[aria-expanded='true'] {
    border-color: var(--color-border-accent-strong-rest);
  }
  &:focus-visible {
    outline: 2px solid var(--color-border-accent-rest);
    outline-offset: 2px;
  }
`;

export const AccountChevron = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-xs);
  color: var(--color-icon-muted);
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-out);

  ${AccountButton}:hover &,
  ${AccountButton}[aria-expanded='true'] & {
    background-color: var(--color-background-subtle);
  }
  & > svg {
    width: 16px;
    height: 16px;
  }
`;

export const AccountText = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
`;

export const AccountName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  line-height: 12px;
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-default);
`;

export const AccountDetail = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  line-height: 10px;
  color: var(--color-text-muted);
`;

export const AccountMini = styled(AccountButton)`
  width: auto;
  padding: var(--space-2xs);
  justify-content: center;
`;
