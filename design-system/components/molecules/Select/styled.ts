import styled, { css } from 'styled-components';
import { floatingMotion } from '../../utilities/motion';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Select as SelectPrimitive } from 'radix-ui';
import { FIELD_SIZE_CONFIG } from '../../utilities/FieldShell';
import type { FieldSize } from '../../utilities/FieldShell';

/** Options use two densities, as in the Figma menu: sm, and md for md–xl. */
type ItemDensity = 'sm' | 'md';
export const itemDensity = (size: FieldSize): ItemDensity =>
  size === 'sm' ? 'sm' : 'md';

const ITEM = {
  sm: {
    padding: 'var(--space-2xs) var(--space-xs)', // 4px 8px; height auto (24px one line)
    fontSize: 'var(--text-font-size-xs)', // 12px
    lineHeight: 'var(--text-line-height-xs)', // 16px
    radius: '6px', // Figma menu sm; no 6px radius token
  },
  md: {
    padding: 'var(--space-2xs-plus) var(--space-xs)', // 6px 8px; height auto (32px one line, 48px two); no 6px token
    fontSize: 'var(--text-font-size-sm)', // 14px
    lineHeight: 'var(--text-line-height-sm)', // 20px
    radius: 'var(--radius-xs)', // 8px
  },
} as const;

/** The selected value (or placeholder) inside the trigger. */
export const TriggerValue = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: var(--space-xs);

  [data-placeholder] > & {
    color: var(--color-text-muted);
  }
`;

export const Chevron = styled.span<{ $size: FieldSize }>`
  display: inline-flex;
  flex-shrink: 0;
  /* Scales like the field's icons: 14 · 16 · 16 · 20. */
  width: ${({ $size }: { $size: FieldSize }) =>
    FIELD_SIZE_CONFIG[$size].iconSize};
  height: ${({ $size }: { $size: FieldSize }) =>
    FIELD_SIZE_CONFIG[$size].iconSize};
  color: var(--color-text-muted);
  transition: transform var(--motion-duration-base) var(--motion-ease-standard);

  [data-state='open'] > & {
    transform: rotate(180deg);
  }

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

interface ContentProps {
  $density: ItemDensity;
}

/** The floating list. Matches the Figma Context Menu with shadow-5. */
export const Content = styled(SelectPrimitive.Content)<ContentProps>`
  box-sizing: border-box;
  z-index: var(--layer-popover); /* with dialogs, above drawers */
  min-width: var(--radix-select-trigger-width);
  /* Long options truncate (with a tooltip) instead of widening the list. */
  max-width: max(var(--radix-select-trigger-width), 320px);
  max-height: min(320px, var(--radix-select-content-available-height));
  ${floatingMotion}
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: var(--space-sm); /* 12px, same as the Combobox panel */
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-5);
  font-family: inherit;
  color: var(--color-text-default);
  border-radius: ${({ $density }: ContentProps) => ITEM[$density].radius};
`;

export const Viewport = styled(SelectPrimitive.Viewport)`
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
`;

interface ItemProps {
  $density: ItemDensity;
}

export const Item = styled(SelectPrimitive.Item)<ItemProps>`
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-standard);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  min-width: 0;
  border-radius: var(--radius-2xs); /* 4px */
  font-weight: var(--font-weight-regular);
  color: var(--color-text-default);
  cursor: pointer;
  user-select: none;
  outline: none;

  ${({ $density }: ItemProps) => {
    const s = ITEM[$density];
    return css`
      padding: ${s.padding};
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};
    `;
  }}

  &[data-state='checked'] {
    background-color: var(--color-surface-neutral-soft-rest);
  }

  &[data-state='checked'] [data-option-label] {
    font-weight: var(--font-weight-medium);
  }

  /* Hover: a lighter gray than the selected row; text keeps its color. */
  &[data-highlighted]:not([data-state='checked']) {
    background-color: var(--color-background-subtle);
  }

  /* Selected row under the pointer or keyboard: one step darker. */
  &[data-highlighted][data-state='checked'] {
    background-color: var(--color-surface-neutral-soft-hover);
  }

  &[data-disabled] {
    color: var(--color-text-soft);
    cursor: not-allowed;
  }
`;

/** Icon + label; also what the trigger shows for the selected option. */
export const ItemRow = styled.span`
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: var(--space-xs);
  min-width: 0;
`;

/** Label line + optional description line. */
export const ItemBody = styled.span`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
`;

/** Second line: 12px subtle, lined up with the label (past the icon). */
export const ItemDescription = styled.span<{ $indent: boolean }>`
  display: block;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  font-weight: var(--font-weight-regular);
  color: var(--color-text-muted); /* lighter than the title, still readable */
  padding-left: ${({ $indent }: { $indent: boolean }) =>
    $indent ? 'calc(var(--size-xs) + var(--space-xs))' : '0'};

  /* Figma: stays subtle on hover; only the label turns accent. */
  [data-disabled] &,
  [aria-disabled='true'] & {
    color: var(--color-text-soft);
  }
`;

export const ItemTrailing = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  margin-left: auto;
  color: var(--color-text-muted);
  font-size: var(--text-font-size-xs);
  font-weight: var(--font-weight-regular);
`;

export const ItemLabel = styled.span.attrs({ 'data-option-label': '' })`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

export const ItemIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: var(--size-xs);
  height: var(--size-xs);

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

export const GroupLabel = styled(SelectPrimitive.Label)`
  padding: var(--space-2xs) var(--space-xs);
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-muted);
`;

export const Separator = styled(SelectPrimitive.Separator)`
  height: 1px;
  margin: var(--space-2xs) 0;
  background-color: var(--color-border-neutral-rest);
`;

/**
 * Fixed last row of a list ("+ Add asset"): outside the scroll, white, with a
 * line above. It cancels the panel's 12px padding to run edge to edge.
 */
export const OptionsFooter = styled.div`
  flex: none;
  margin: var(--space-xs) calc(var(--space-sm) * -1) calc(var(--space-sm) * -1);
  padding: var(--space-md) var(--space-sm);
  border-top: 1px solid var(--color-border-neutral-rest);
  background-color: var(--color-surface-panel);
`;
