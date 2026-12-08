import styled, { css } from 'styled-components';
import { FIELD_SIZE_CONFIG } from '../../utilities/FieldShell';
import type { FieldSize } from '../../utilities/FieldShell';

/**
 * Multi-line field box. Same border, radius, hover, focus ring, error,
 * disabled and read-only as FieldShell (Input, Select…), so a text area
 * next to a text field looks like the same family. Height comes from the
 * content instead of the control scale.
 */
export const TextBox = styled.div<{ $size: FieldSize }>`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  background-color: var(--color-surface-neutral-contrast-light);
  border: 1px solid var(--color-border-neutral-rest);
  color: var(--color-text-default);
  cursor: text;
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    border-color var(--motion-duration-fast) var(--motion-ease-standard),
    box-shadow var(--motion-duration-fast) var(--motion-ease-standard);

  ${({ $size }: { $size: FieldSize }) => {
    const s = FIELD_SIZE_CONFIG[$size];
    return css`
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};
      border-radius: ${s.borderRadius};
      --text-box-pad-x: calc(${s.paddingX} - 1px);
      --text-box-line: ${s.lineHeight};
    `;
  }}

  &:hover:not([data-disabled]):not([data-readonly]):not(:focus-within) {
    background-color: var(--color-background-subtle);
    border-color: var(--color-border-neutral-hover);
  }

  &:focus-within {
    border-color: var(--color-border-accent-strong-rest);
    box-shadow: var(--control-ring-focus);
  }

  &[data-invalid] {
    border-color: var(--color-border-error-strong-rest);
    box-shadow: var(--control-ring-error);

    &:focus-within {
      border-color: var(--color-border-error-strong-rest);
      box-shadow: var(--control-ring-error-focus);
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

/** The bare textarea: grows with its text (JS), then scrolls. */
export const TextAreaInput = styled.textarea`
  all: unset;
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-width: 0;
  padding: var(--space-xs) var(--text-box-pad-x);
  font: inherit;
  color: inherit;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  overflow-y: auto;
  resize: none;

  &::placeholder {
    color: var(--color-text-muted);
    opacity: 1;
  }

  &:disabled {
    cursor: not-allowed;
    -webkit-text-fill-color: var(--color-text-muted);
  }
`;

/** Bottom-right row inside the box: counter, then the AI button. */
export const TextBoxFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-xs);
  min-height: var(--control-height-sm);
  padding: 0 var(--space-2xs) var(--space-2xs) var(--text-box-pad-x);
`;

export const Counter = styled.span<{ $atLimit: boolean }>`
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  font-variant-numeric: tabular-nums;
  color: ${({ $atLimit }: { $atLimit: boolean }) =>
    $atLimit ? 'var(--color-text-error)' : 'var(--color-text-muted)'};
  transition: color var(--motion-duration-fast) var(--motion-ease-standard);
`;
