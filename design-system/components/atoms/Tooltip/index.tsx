import React, { createContext, useContext } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Tooltip as TooltipPrimitive } from 'radix-ui';
import styled from 'styled-components';
import { floatingMotion } from '../../utilities/motion';
import type { TooltipGroupProps, TooltipProps } from './types';

const TONE = {
  dark: {
    bg: 'var(--color-surface-neutral-contrast-dark)',
    fg: 'var(--color-surface-neutral-contrast-light)',
  },
  light: { bg: 'var(--color-surface-panel)', fg: 'var(--color-text-default)' },
};

const Content = styled(TooltipPrimitive.Content)<{
  $tone: 'dark' | 'light';
  $maxWidth: number;
}>`
  box-sizing: border-box;
  z-index: var(--layer-popover);
  max-width: ${({ $maxWidth }: { $maxWidth: number }) => $maxWidth}px;
  padding: var(--space-xs); /* 8px */
  border-radius: var(--radius-xs); /* 8px */
  background-color: ${({ $tone }: { $tone: 'dark' | 'light' }) =>
    TONE[$tone].bg};
  color: ${({ $tone }: { $tone: 'dark' | 'light' }) => TONE[$tone].fg};
  box-shadow: ${({ $tone }: { $tone: 'dark' | 'light' }) =>
    $tone === 'light' ? 'var(--elevation-4)' : 'none'};
  font-family: inherit;
  font-size: var(--text-font-size-xs); /* 12px */
  line-height: var(--text-line-height-xs); /* 16px */
  font-weight: var(--font-weight-medium);
  overflow-wrap: anywhere;
  user-select: none;
  /* Read-only: it never takes a click meant for what is under it. */
  pointer-events: none;
  ${floatingMotion}
`;

/** The text, cut with "…" after `maxLines` lines. */
const Text = styled.span<{ $maxLines: number }>`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: ${({ $maxLines }: { $maxLines: number }) => $maxLines};
  overflow: hidden;
`;

const InGroup = createContext(false);

/**
 * Shares one provider between many tooltips (rows of a list or table): the
 * first waits `delay`; moving to the next trigger right after opens it at
 * once. Tooltips outside a group keep their own provider.
 */
export const TooltipGroup = ({
  children,
  delay = 200,
  skipDelay = 300,
}: TooltipGroupProps) => (
  <InGroup.Provider value>
    <TooltipPrimitive.Provider
      delayDuration={delay}
      skipDelayDuration={skipDelay}
    >
      {children}
    </TooltipPrimitive.Provider>
  </InGroup.Provider>
);

const Arrow = styled(TooltipPrimitive.Arrow)<{ $tone: 'dark' | 'light' }>`
  fill: ${({ $tone }: { $tone: 'dark' | 'light' }) => TONE[$tone].bg};
`;

/**
 * Tooltip: a short label on hover and keyboard focus. Dark by default
 * (Figma Base), light on dark surfaces (Figma Opposite), 12px medium text,
 * radius 8, arrow, max 240px wide. Opens after 200ms with the base motion,
 * sliding out of the side it attaches to; closes faster.
 *
 * Use it for icon-only buttons and cut-off text (TruncationTooltip builds
 * on it). Never put actions or anything people must read to finish a task
 * in a tooltip: it is not reachable on touch.
 *
 * @example
 * <Tooltip content="Delete">
 *   <IconButton aria-label="Delete" icon={<IconTrash />} />
 * </Tooltip>
 */
export const Tooltip = ({
  content,
  children,
  side = 'top',
  align = 'center',
  tone = 'dark',
  delay = 200,
  maxWidth = 240,
  maxLines = 6,
  noArrow = false,
  disabled = false,
  open,
  defaultOpen,
  onOpenChange,
  'data-testid': testId,
}: TooltipProps) => {
  const grouped = useContext(InGroup);
  if (disabled || content === null || content === undefined || content === '')
    return children;
  // Own provider so it works anywhere (isolated renders, portals, tests),
  // unless a TooltipGroup shares one.
  const Wrapper = grouped ? React.Fragment : TooltipPrimitive.Provider;
  const wrapperProps = grouped ? {} : { delayDuration: delay };
  return (
    <Wrapper {...wrapperProps}>
      <TooltipPrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        disableHoverableContent
      >
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal
          container={
            typeof document !== 'undefined'
              ? document.querySelector<HTMLElement>('.radix-themes') ??
                undefined
              : undefined
          }
        >
          <Content
            side={side}
            align={align}
            sideOffset={4}
            collisionPadding={8}
            $tone={tone}
            $maxWidth={maxWidth}
            data-testid={testId}
          >
            <Text $maxLines={maxLines}>{content}</Text>
            {noArrow ? null : <Arrow $tone={tone} width={12} height={6} />}
          </Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </Wrapper>
  );
};

export type { TooltipGroupProps, TooltipProps, TooltipSide } from './types';
export default Tooltip;
