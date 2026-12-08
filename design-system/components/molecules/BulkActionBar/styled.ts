import styled, { css } from 'styled-components';

/** Positions the bar (and its banner) on the window. */
export const Stack = styled.div<{ $floating: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2xs);
  animation: bulk-bar-in var(--motion-duration-base) var(--motion-ease-out);

  @keyframes bulk-bar-in {
    from {
      opacity: 0;
      transform: translateY(var(--motion-distance-md));
    }
  }

  ${({ $floating }: { $floating: boolean }) =>
    $floating &&
    css`
      position: fixed;
      left: 50%;
      bottom: var(--space-lg);
      translate: -50% 0;
      z-index: calc(var(--layer-popover) - 100);
    `}
`;

export const Banner = styled.div`
  padding: var(--space-3xs) var(--space-xs);
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-neutral-contrast-dark);
  color: var(--color-text-keep-white);
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  text-align: center;
`;

/** Dark bar: count, actions, x. */
export const Bar = styled.div`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  min-height: var(--control-height-xl);
  padding: var(--space-xs) var(--space-xs) var(--space-xs) var(--space-md);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface-neutral-contrast-dark);
  color: var(--color-text-keep-white);
  box-shadow: var(--elevation-5);
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
`;

export const Count = styled.span`
  white-space: nowrap;
`;

/** Thin line between "N selected" and the actions. */
export const Divider = styled.span`
  flex: none;
  align-self: center;
  width: 1px;
  height: var(--size-sm);
  margin: 0 var(--space-3xs);
  background-color: rgb(255 255 255 / 24%);
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
`;

/** Text button on the dark bar. */
export const BarButton = styled.button`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  height: var(--control-height-md);
  padding: 0 var(--space-xs);
  border-radius: var(--radius-xs);
  cursor: pointer;
  white-space: nowrap;
  font-weight: var(--font-weight-medium);
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-out);

  &:hover,
  &[data-state='open'],
  &[aria-expanded='true'] {
    background-color: rgb(255 255 255 / 16%);
  }

  &:focus-visible {
    outline: 2px solid var(--color-border-accent-rest);
    outline-offset: 1px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  gap: var(--space-3xs);

  & > svg {
    width: var(--size-sm);
    height: var(--size-sm);
  }
`;

export const IconAction = styled(BarButton)`
  width: var(--control-height-md);
  padding: 0;
  justify-content: center;
`;
