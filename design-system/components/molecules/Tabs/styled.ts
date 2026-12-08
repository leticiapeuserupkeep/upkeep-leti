import styled, { css } from 'styled-components';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Tabs as TabsPrimitive } from 'radix-ui';
import { TAB_SIZE_CONFIG } from './constants';
import type { TabsSize } from './types';

export const List = styled(TabsPrimitive.List)<{ $divider: boolean }>`
  box-sizing: border-box;
  display: flex;
  align-items: stretch;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
  ${({ $divider }: { $divider: boolean }) =>
    $divider
      ? 'box-shadow: inset 0 -1px 0 0 var(--color-border-neutral-base);'
      : ''}

  &::-webkit-scrollbar {
    display: none;
  }
`;

/** The 28px (md) / 20px (sm) chip inside the tab: hover and pressed fill it. */
export const Chip = styled.span`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2xs);
  border-radius: var(--radius-2xs);
  white-space: nowrap;
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    box-shadow var(--motion-duration-fast) var(--motion-ease-standard);

  & > svg {
    flex-shrink: 0;
  }
`;

export const Trigger = styled(TabsPrimitive.Trigger)<{ $size: TabsSize }>`
  all: unset;
  box-sizing: border-box;
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  cursor: pointer;
  font-family: inherit;
  font-weight: var(--font-weight-regular);
  color: var(--color-text-subtle);
  transition: color var(--motion-duration-fast) var(--motion-ease-standard);

  ${({ $size }: { $size: TabsSize }) => {
    const s = TAB_SIZE_CONFIG[$size];
    return css`
      min-height: ${s.height};
      padding: 0 ${s.paddingX};
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};

      & ${Chip} {
        padding: ${s.innerPadding};
      }
      & ${Chip} > svg {
        width: ${s.icon};
        height: ${s.icon};
      }
    `;
  }}

  /* Selected underline: 2px accent across the whole tab; grows in softly. */
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background-color: var(--color-surface-accent-strong-rest);
    transform: scaleX(0);
    opacity: 0;
    transition: transform var(--motion-duration-base) var(--motion-ease-out),
      opacity var(--motion-duration-base) var(--motion-ease-out);
  }

  &:hover:not([data-disabled]) {
    color: var(--color-text-default);
  }
  &:hover:not([data-disabled]) ${Chip} {
    background-color: var(--color-surface-neutral-soft-rest);
  }
  &:active:not([data-disabled]) ${Chip} {
    background-color: var(--color-surface-neutral-soft-hover);
  }

  &[data-state='active'] {
    color: var(--color-text-default);
    font-weight: var(--font-weight-medium);
  }
  &[data-state='active']::after {
    transform: scaleX(1);
    opacity: 1;
  }
  /* The selected tab is not filled on hover: the underline already marks it. */
  &[data-state='active']:hover ${Chip} {
    background-color: transparent;
  }

  &:focus-visible ${Chip} {
    box-shadow: var(--control-ring-focus);
  }

  &[data-disabled] {
    color: var(--color-text-soft);
    cursor: not-allowed;
  }
`;

export const Content = styled(TabsPrimitive.Content)`
  outline: none;

  &:focus-visible {
    box-shadow: var(--control-ring-focus);
  }
`;
