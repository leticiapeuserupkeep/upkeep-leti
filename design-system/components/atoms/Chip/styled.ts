import styled, { css } from 'styled-components';
import { CHIP_ICON, CHIP_REMOVE, CHIP_SIZE_CONFIG } from './constants';
import type { ChipSize } from './types';

/* Pill radius as a value: Radix Themes redefines --radius-full to 0 (see Badge). */
const PILL = '9999px';

interface RootProps {
  $size: ChipSize;
  $selected: boolean;
  $interactive: boolean;
  $disabled: boolean;
}

export const Root = styled.span<RootProps>`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  border-radius: ${PILL};
  border: 0;
  background-color: ${({ $selected }: RootProps) =>
    $selected
      ? 'var(--color-surface-accent-soft-rest)'
      : 'var(--color-surface-neutral-soft-rest)'};
  color: var(--color-text-default);
  font-family: inherit;
  font-weight: var(--font-weight-regular);
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-standard);

  ${({ $size }: RootProps) => {
    const s = CHIP_SIZE_CONFIG[$size];
    return css`
      height: ${s.height};
      padding: 0 ${s.paddingX};
      gap: ${s.gap};
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};
      & svg {
        width: ${CHIP_ICON[$size]};
        height: ${CHIP_ICON[$size]};
        flex-shrink: 0;
      }
    `;
  }}

  ${({ $interactive, $selected, $disabled }: RootProps) =>
    $interactive && !$disabled
      ? css`
          &:hover {
            background-color: ${$selected
              ? 'var(--color-surface-accent-soft-hover)'
              : 'var(--color-surface-neutral-soft-hover)'};
          }
        `
      : ''}

  ${({ $disabled }: RootProps) =>
    $disabled
      ? css`
          color: var(--color-text-soft);
          cursor: not-allowed;
        `
      : ''}
`;

export const Label = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Icon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
`;

/** The content as a button: fills the chip so the whole pill is the target. */
export const LabelButton = styled.button`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: inherit;
  min-width: 0;
  height: 100%;
  cursor: pointer;
  border-radius: ${PILL};

  &:focus-visible {
    box-shadow: var(--control-ring-focus);
  }
  &:disabled {
    cursor: not-allowed;
  }
`;

export const Remove = styled.button<{ $size: ChipSize }>`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  border-radius: ${PILL};
  color: var(--color-icon-subtle, var(--color-text-subtle));
  width: ${({ $size }: { $size: ChipSize }) => CHIP_REMOVE[$size]};
  height: ${({ $size }: { $size: ChipSize }) => CHIP_REMOVE[$size]};
  margin-right: calc(var(--space-2xs) * -1);

  &:hover:not(:disabled) {
    color: var(--color-text-default);
    background-color: var(--color-surface-neutral-soft-active);
  }
  &:focus-visible {
    box-shadow: var(--control-ring-focus);
  }
  &:disabled {
    cursor: not-allowed;
    color: var(--color-text-soft);
  }
`;
