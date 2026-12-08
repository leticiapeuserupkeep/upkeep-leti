import styled from 'styled-components';
// eslint-disable-next-line import/no-extraneous-dependencies
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import { SEGMENT_SIZE_CONFIG } from './constants';
import type { SegmentedControlSize } from './types';

/** Gray track: the segments sit on it, the selected one is a flat white pill (no shadow). */
export const Root = styled(ToggleGroupPrimitive.Root)<{
  $fullWidth: boolean;
}>`
  box-sizing: border-box;
  display: ${({ $fullWidth }: { $fullWidth: boolean }) =>
    $fullWidth ? 'flex' : 'inline-flex'};
  align-items: stretch;
  gap: var(--space-3xs);
  padding: var(--space-3xs);
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-neutral-soft-rest);
`;

export const Item = styled(ToggleGroupPrimitive.Item)<{
  $size: SegmentedControlSize;
  $fullWidth: boolean;
}>`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2xs);
  flex: ${({ $fullWidth }: { $fullWidth: boolean }) =>
    $fullWidth ? '1 1 0' : '0 0 auto'};
  cursor: pointer;
  white-space: nowrap;
  font-family: inherit;
  font-weight: var(--font-weight-regular);
  color: var(--color-text-subtle);
  border-radius: var(--radius-2xs);
  transition: color var(--motion-duration-fast) var(--motion-ease-standard),
    background-color var(--motion-duration-fast) var(--motion-ease-standard);

  ${({ $size }: { $size: SegmentedControlSize }) => {
    const s = SEGMENT_SIZE_CONFIG[$size];
    return `
      height: calc(${s.height} - 4px);
      padding: 0 ${s.paddingX};
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};
      & > svg {
        flex-shrink: 0;
        width: ${s.icon};
        height: ${s.icon};
      }
    `;
  }}

  &:hover:not([data-disabled]):not([data-state='on']) {
    color: var(--color-text-default);
    background-color: var(--color-surface-neutral-soft-hover);
  }

  &[data-state='on'] {
    color: var(--color-text-default);
    font-weight: var(--font-weight-medium);
    background-color: var(--color-surface-panel);
  }

  &:focus-visible {
    box-shadow: var(--control-ring-focus);
  }

  &[data-disabled] {
    color: var(--color-text-soft);
    cursor: not-allowed;
  }
`;
