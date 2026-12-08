import styled, { css } from 'styled-components';
// eslint-disable-next-line import/no-extraneous-dependencies
import { DropdownMenu as MenuPrimitive } from 'radix-ui';
import { floatingMotion } from '../../utilities/motion';
import { DROPDOWN_ITEM_SIZE } from './constants';
import type { DropdownItemVariant, DropdownSize } from './types';

/** Same floating surface as Select and Date Picker panels. */
const panel = css`
  box-sizing: border-box;
  z-index: var(--layer-popover);
  display: flex;
  flex-direction: column;
  gap: var(--space-3xs);
  max-height: var(--radix-dropdown-menu-content-available-height);
  overflow-y: auto;
  padding: var(--space-sm); /* 12px, as the Figma menu */
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-5);
  color: var(--color-text-default);
  font-family: inherit;
  outline: none;
  ${floatingMotion}
`;

export const Content = styled(MenuPrimitive.Content)<{ $minWidth: string }>`
  ${panel}
  min-width: ${({ $minWidth }: { $minWidth: string }) => $minWidth};
`;

export const SubContent = styled(MenuPrimitive.SubContent)`
  ${panel}
  min-width: 160px;
`;

/** Shared row look for Item, CheckboxItem, RadioItem and SubTrigger. */
export const itemRow = (
  size: DropdownSize,
  variant: DropdownItemVariant = 'default',
) => {
  const s = DROPDOWN_ITEM_SIZE[size];
  return css`
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    min-height: ${s.minHeight};
    padding: ${s.padding};
    border-radius: var(--radius-2xs);
    font-family: inherit;
    font-size: ${s.fontSize};
    line-height: ${s.lineHeight};
    font-weight: var(--font-weight-regular);
    color: ${variant === 'destructive'
      ? 'var(--color-text-error)'
      : 'var(--color-text-default)'};
    cursor: pointer;
    user-select: none;
    transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard);

    &[data-highlighted] {
      background-color: var(--color-background-subtle);
    }
    &:active:not([data-disabled]) {
      background-color: var(--color-surface-neutral-soft-hover);
    }
    /* A chosen option (radio / checkbox / open submenu): neutral gray, medium. */
    &[data-state='checked'],
    &[data-state='open'] {
      background-color: var(--color-surface-neutral-soft-rest);
    }
    &[data-state='checked'] [data-item-label] {
      font-weight: var(--font-weight-medium);
    }
    &[data-disabled] {
      color: var(--color-text-soft);
      cursor: not-allowed;
    }
    &[data-disabled] [data-item-description] {
      color: var(--color-text-soft);
    }

    & [data-item-icon] {
      width: ${s.icon};
      height: ${s.icon};
    }
  `;
};

export const Item = styled(MenuPrimitive.Item)<{
  $size: DropdownSize;
  $variant: DropdownItemVariant;
}>`
  ${({
    $size,
    $variant,
  }: {
    $size: DropdownSize;
    $variant: DropdownItemVariant;
  }) => itemRow($size, $variant)}
`;

export const CheckboxItem = styled(MenuPrimitive.CheckboxItem)<{
  $size: DropdownSize;
}>`
  ${({ $size }: { $size: DropdownSize }) => itemRow($size)}
`;

export const RadioItem = styled(MenuPrimitive.RadioItem)<{
  $size: DropdownSize;
}>`
  ${({ $size }: { $size: DropdownSize }) => itemRow($size)}
`;

export const SubTrigger = styled(MenuPrimitive.SubTrigger)<{
  $size: DropdownSize;
}>`
  ${({ $size }: { $size: DropdownSize }) => itemRow($size)}
`;

export const ItemIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  color: inherit;

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

/** Keeps labels aligned when siblings show a leading icon or trailing tag. */
export const ItemIconPlaceholder = styled(ItemIcon)`
  visibility: hidden;
  pointer-events: none;
`;

/** Matches SubChevron width when a sibling reserves the trailing column. */
export const ItemTrailingPlaceholder = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  margin-left: auto;
  width: var(--size-xs);
  height: var(--size-xs);
  visibility: hidden;
  pointer-events: none;
`;

export const ItemText = styled.span`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
`;

export const ItemDescription = styled.span`
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  font-weight: var(--font-weight-regular);
  color: var(--color-text-muted);
`;

export const Shortcut = styled.span`
  flex-shrink: 0;
  margin-left: auto;
  padding-left: var(--space-md);
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  color: var(--color-text-muted);
`;

/** Checkbox box: chosen is accent blue, as the DS Checkbox. */
export const CheckBox = styled.span`
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-xs);
  height: var(--size-xs);
  border: 1px solid var(--color-border-neutral-rest);
  border-radius: var(--radius-2xs);
  background-color: var(--color-surface-neutral-contrast-light);
  color: var(--color-surface-neutral-contrast-light);
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    border-color var(--motion-duration-fast) var(--motion-ease-standard);

  [data-state='checked'] > & {
    border-color: var(--color-surface-accent-strong-rest);
    background-color: var(--color-surface-accent-strong-rest);
    color: var(--color-text-keep-white);
  }
  /* A small, steady check: 10px of icon in the 16px box. */
  & svg {
    width: 10px;
    height: 10px;
  }
  & path {
    stroke-width: 2.5;
  }
`;

/** Radio dot: chosen is accent blue, as the DS Radio. */
export const RadioDot = styled.span`
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-xs);
  height: var(--size-xs);
  border: 1px solid var(--color-border-neutral-rest);
  border-radius: 9999px;
  background-color: var(--color-surface-neutral-contrast-light);
  transition: border-color var(--motion-duration-fast)
    var(--motion-ease-standard);

  &::after {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 9999px;
    background-color: var(--color-surface-accent-strong-rest);
    transform: scale(0);
    transition: transform var(--motion-duration-fast) var(--motion-ease-out);
  }
  [data-state='checked'] > & {
    border-color: var(--color-surface-accent-strong-rest);
  }
  [data-state='checked'] > &::after {
    transform: scale(1);
  }
`;

export const SubChevron = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  margin-left: auto;
  width: var(--size-xs);
  height: var(--size-xs);
  color: var(--color-text-muted);

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

export const Label = styled(MenuPrimitive.Label)`
  padding: var(--space-2xs) var(--space-xs);
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-muted);
`;

export const Separator = styled(MenuPrimitive.Separator)`
  flex-shrink: 0;
  height: 1px;
  margin: var(--space-2xs) 0;
  background-color: var(--color-border-neutral-base);
`;
