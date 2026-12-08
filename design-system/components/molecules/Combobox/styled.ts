import styled, { css } from 'styled-components';
import { floatingMotion } from '../../utilities/motion';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Popover as PopoverPrimitive } from 'radix-ui';
import { FIELD_SIZE_CONFIG } from '../../utilities/FieldShell';
import type { FieldSize } from '../../utilities/FieldShell';

type Density = 'sm' | 'md';
export const density = (size: FieldSize): Density =>
  size === 'sm' ? 'sm' : 'md';

const OPTION = {
  sm: {
    padding: 'var(--space-2xs) var(--space-xs)',
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
  },
  md: {
    padding: 'var(--space-2xs-plus) var(--space-xs)',
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
  },
} as const;

/** The value in the field: first choice, then "+N" for the rest. */
export const TriggerValue = styled.span`
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: var(--space-xs);
  min-width: 0;
`;

export const TriggerPrefix = styled.span`
  flex-shrink: 0;
  color: var(--color-text-muted);
`;

export const TriggerText = styled.span<{ $placeholder: boolean }>`
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: ${({ $placeholder }: { $placeholder: boolean }) =>
    $placeholder ? 'var(--color-text-muted)' : 'inherit'};
`;

export const Chevron = styled.span<{ $size: FieldSize }>`
  display: inline-flex;
  flex-shrink: 0;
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

/** Floating panel: same surface as the Select list (shadow-5, layer). */
export const Panel = styled(PopoverPrimitive.Content)`
  box-sizing: border-box;
  z-index: var(--layer-popover);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  min-width: max(var(--radix-popover-trigger-width), 240px);

  /* Search + filter on one row need a little more room. */
  &[data-filter] {
    min-width: max(var(--radix-popover-trigger-width), 320px);
  }
  max-width: max(var(--radix-popover-trigger-width), 360px);
  max-height: min(400px, var(--radix-popover-content-available-height));
  ${floatingMotion}
  padding: var(--space-sm); /* 12px */
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-5);
  font-family: inherit;
  color: var(--color-text-default);
  outline: none;
`;

/**
 * Top of a multiple list: the search box and "3 of 12 selected" + Clear on a
 * light gray band that runs edge to edge of the panel (it cancels the panel's
 * 12px padding), so they read as part of the list below.
 */
export const PanelHeader = styled.div<{ $filled: boolean }>`
  display: flex;
  flex-direction: column;

  ${({ $filled }: { $filled: boolean }) =>
    $filled &&
    css`
      margin: calc(var(--space-sm) * -1) calc(var(--space-sm) * -1) 0;
      padding: var(--space-sm) var(--space-sm) 0;
      border-radius: var(--radius-xs) var(--radius-xs) 0 0;
      background-color: var(--color-background-subtle);
    `}
`;

/** "3 of 12 selected" + Clear: 12px text, 12px above and below. */
export const ResultsBar = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-sm) var(--space-xs);
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  color: var(--color-text-subtle);
`;

export const ResultsActions = styled.span`
  display: inline-flex;
  gap: var(--space-xs);
  margin-left: auto;
`;

export const TextAction = styled.button`
  all: unset;
  cursor: pointer;
  font-weight: var(--font-weight-medium);
  color: var(--color-text-accent);
  border-radius: var(--radius-2xs);

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid var(--color-border-accent-strong-rest);
    outline-offset: 2px;
  }

  &:disabled {
    color: var(--color-text-soft);
    cursor: not-allowed;
    text-decoration: none;
  }
`;

export const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: var(--space-3xs); /* 2px between rows */
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  min-height: 0;
  outline: none;
`;

interface OptionProps {
  $density: Density;
}

export const Option = styled.li<OptionProps>`
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-standard);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  min-width: 0;
  border-radius: var(--radius-2xs);
  font-weight: var(--font-weight-regular);
  color: var(--color-text-default);
  cursor: pointer;
  user-select: none;

  ${({ $density }: OptionProps) => {
    const s = OPTION[$density];
    return css`
      padding: ${s.padding};
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};
    `;
  }}

  &[aria-selected='true'] {
    background-color: var(--color-surface-neutral-soft-rest);
  }

  /* Selected (checked) rows: title in medium; the second line stays regular. */
  &[aria-selected='true'] [data-option-label] {
    font-weight: var(--font-weight-medium);
  }

  /* Hover / keyboard: lighter gray than selected; text keeps its color. */
  &[data-active]:not([aria-selected='true']),
  &:hover:not([aria-selected='true']):not([aria-disabled='true']) {
    background-color: var(--color-background-subtle);
  }

  &[data-active][aria-selected='true'],
  &:hover[aria-selected='true']:not([aria-disabled='true']) {
    background-color: var(--color-surface-neutral-soft-hover);
  }

  &[aria-disabled='true'] {
    color: var(--color-text-soft);
    cursor: not-allowed;
    background-color: transparent;
  }
`;

/** Status rows: loading, no results. */
export const StatusRow = styled.li`
  padding: var(--space-xs);
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  color: var(--color-text-muted);
  text-align: center;
`;

/** Checkbox drawn for multi-select rows (until the DS Checkbox lands). */
export const CheckBox = styled.span<{ $checked: boolean }>`
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-xs); /* 16px */
  height: var(--size-xs);
  border-radius: var(--radius-2xs);
  /* Same look as the DS Checkbox: chosen is accent blue with a white mark. */
  border: 1px solid
    ${({ $checked }: { $checked: boolean }) =>
      $checked
        ? 'var(--color-surface-accent-strong-rest)'
        : 'var(--color-border-neutral-rest)'};
  background-color: ${({ $checked }: { $checked: boolean }) =>
    $checked
      ? 'var(--color-surface-accent-strong-rest)'
      : 'var(--color-surface-neutral-contrast-light)'};
  color: var(--color-text-keep-white);
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    border-color var(--motion-duration-fast) var(--motion-ease-standard);

  /* A small, steady check: 10px of icon in the 16px box. */
  & svg {
    width: 10px;
    height: 10px;
  }
  & path {
    stroke-width: 2.5;
  }

  [aria-disabled='true'] > & {
    opacity: 0.5;
  }
`;

/** Check at the right of the chosen row in single mode (from PM pickers). */
export const CheckMark = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: var(--size-xs);
  height: var(--size-xs);
  color: var(--color-text-accent);

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

/** Search box and filter on one row. */
export const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-xs);

  & > :first-child {
    flex: 1 1 auto;
    min-width: 0;
  }
`;

export const FilterSlot = styled.div`
  flex: 0 0 auto;
`;

/** Grip of a reorderable row: a button so the keyboard can pick the row up. */
export const DragHandle = styled.button`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 20px;
  margin-inline-start: auto;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-icon-subtle);
  border-radius: var(--radius-2xs);
  cursor: grab;
  touch-action: none;
  /* Only on hover (or keyboard focus) of the row. */
  opacity: 0;
  transition: opacity var(--motion-duration-fast, 120ms) ease;

  li:hover > &,
  li[data-active] > &,
  &:focus-visible,
  &:active {
    opacity: 1;
  }
  & svg {
    width: 16px;
    height: 16px;
  }
  &:active {
    cursor: grabbing;
  }
  &:focus-visible {
    outline: 2px solid var(--color-surface-accent-strong-rest);
    outline-offset: 1px;
  }
`;
