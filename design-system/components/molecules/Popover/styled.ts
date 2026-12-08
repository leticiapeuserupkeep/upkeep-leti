import styled from 'styled-components';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Popover as PopoverPrimitive } from 'radix-ui';
import { floatingMotion } from '../../utilities/motion';
import { POPOVER_WIDTH } from './constants';
import type { PopoverSize } from './types';

/** Same surface as the Combobox, Select and Dropdown lists: panel color, 8px radius, elevation 5. */
export const Panel = styled(PopoverPrimitive.Content)<{ $size: PopoverSize }>`
  box-sizing: border-box;
  z-index: var(--layer-popover);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  width: ${({ $size }: { $size: PopoverSize }) => POPOVER_WIDTH[$size]};
  max-width: var(--radix-popover-content-available-width);
  max-height: var(--radix-popover-content-available-height);
  overflow: auto;
  ${floatingMotion}
  padding: var(--space-md); /* 16px on every side */
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-5);
  font-family: inherit;
  color: var(--color-text-default);
  outline: none;
`;

export const Header = styled.div`
  display: flex;
  align-items: flex-start;
  gap: var(--space-xs);
  padding-bottom: var(--space-xs); /* 8px before the body */
`;

export const HeaderText = styled.div`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
`;

export const Title = styled.h3`
  margin: 0;
  font-size: var(--text-font-size-md);
  line-height: var(--text-line-height-md);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-default);
`;

export const Description = styled.p`
  margin: 0;
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  color: var(--color-text-subtle);
`;

export const CloseButton = styled.button`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  margin: calc(var(--space-2xs) * -1) calc(var(--space-2xs) * -1) 0 0;
  border-radius: var(--radius-2xs);
  cursor: pointer;
  color: var(--color-text-subtle);

  & svg {
    width: 16px;
    height: 16px;
  }
  &:hover {
    color: var(--color-text-default);
    background-color: var(--color-surface-neutral-soft-rest);
  }
  &:focus-visible {
    box-shadow: var(--control-ring-focus);
  }
`;

export const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-xs);
  padding-top: var(--space-xs); /* 8px after the body */
`;
