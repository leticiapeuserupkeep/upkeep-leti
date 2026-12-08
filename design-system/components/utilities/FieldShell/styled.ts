import styled, { css } from 'styled-components';
import { FIELD_SIZE_CONFIG } from './constants';
import type { FieldSize } from './types';

interface FieldShellProps {
  $size: FieldSize;
  $hasTrailing: boolean;
}

/**
 * The visible field box shared by Input, SearchField, Select and other
 * fields: size, border, radius, hover, focus ring, error, disabled and
 * read-only. States come from data attributes (data-invalid, data-disabled,
 * data-readonly) so the shell works around an input or as a button trigger
 * (`as="button"`). Focus uses :focus-within, which also matches the shell
 * itself.
 */
export const FieldShell = styled.div<FieldShellProps>`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  width: 100%;
  min-width: 0;
  /* Never squeeze below the size's height in a tight flex column. */
  flex-shrink: 0;
  background-color: var(--color-surface-neutral-contrast-light);
  border: 1px solid var(--color-border-neutral-rest);
  color: var(--color-text-default);
  cursor: text;
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    border-color var(--motion-duration-fast) var(--motion-ease-standard),
    box-shadow var(--motion-duration-fast) var(--motion-ease-standard);

  ${({ $size, $hasTrailing }: FieldShellProps) => {
    const s = FIELD_SIZE_CONFIG[$size];
    // The 1px border is part of paddingX, so the text lands where Figma has it.
    return css`
      height: ${s.height};
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};
      border-radius: ${s.borderRadius};
      padding-left: calc(${s.paddingX} - 1px);
      padding-right: ${$hasTrailing
        ? 'calc(var(--space-2xs) - 1px)'
        : `calc(${s.paddingX} - 1px)`};
    `;
  }}

  &:hover:not([data-disabled]):not([data-readonly]):not(:focus-within):not([data-state='open']) {
    background-color: var(--color-background-subtle);
    border-color: var(--color-border-neutral-hover);
  }

  /* As a trigger (Select, DatePicker): a button that looks like the field. */
  &:is(button) {
    margin: 0;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    outline: none;
  }

  /* Focused, or an open list/popover (Figma "Active"). A trigger whose
     popover takes the focus (Combobox search) opts out with
     data-open-ring="off": the search box shows the focus instead. */
  &:focus-within,
  &[data-state='open']:not([data-open-ring='off']) {
    border-color: var(--color-border-accent-strong-rest);
    box-shadow: var(--control-ring-focus);
  }

  /* Error: red border and a red glow, stronger while focused. */
  &[data-invalid] {
    /* The strong error border (red-9) matches the focus border's strength;
       border-error-rest stops at red-6, which reads pink. */
    border-color: var(--color-border-error-strong-rest);
    box-shadow: var(--control-ring-error);

    &:focus-within,
    &[data-state='open']:not([data-open-ring='off']) {
      border-color: var(--color-border-error-strong-rest);
      box-shadow: var(--control-ring-error-focus);
    }

    /* Figma: the leading icon turns red with the border. */
    [data-field-leading] {
      color: var(--color-text-error);
    }
  }

  &[data-readonly],
  &[data-disabled] {
    background-color: var(--color-surface-neutral-soft-rest);
  }

  &[data-disabled] {
    cursor: not-allowed;
    color: var(--color-text-muted);
  }
`;

/** The bare text input inside a FieldShell. */
export const FieldInput = styled.input`
  all: unset;
  box-sizing: border-box;
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  font: inherit;
  color: inherit;
  /* DS rule: cut-off text gets an ellipsis (and a tooltip when not editable). */
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;

  &::placeholder {
    color: var(--color-text-muted);
    opacity: 1;
  }

  &:disabled {
    cursor: not-allowed;
    -webkit-text-fill-color: var(--color-text-muted);
  }

  /* Native search/number chrome fights the DS look. */
  &::-webkit-search-cancel-button,
  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`;

interface SlotProps {
  $size: FieldSize;
}

/** Decorative icon before the value. */
export const FieldLeadingIcon = styled.span.attrs({
  'data-field-leading': '',
})<SlotProps>`
  display: inline-flex;
  flex-shrink: 0;
  color: var(--color-text-muted);

  ${({ $size }: SlotProps) => css`
    width: ${FIELD_SIZE_CONFIG[$size].iconSize};
    height: ${FIELD_SIZE_CONFIG[$size].iconSize};
  `}

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

/** Slot after the value, usually an IconButton one size down. */
export const FieldTrailing = styled.span`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  margin-left: calc(-1 * var(--space-2xs));
`;
