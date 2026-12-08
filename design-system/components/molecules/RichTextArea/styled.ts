import styled from 'styled-components';

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2xs);
  padding: var(--space-2xs);
  border-bottom: 1px solid var(--color-border-neutral-base);
`;

export const ToolbarDivider = styled.span`
  width: 1px;
  align-self: stretch;
  margin: var(--space-2xs) var(--space-2xs);
  background-color: var(--color-border-neutral-base);
`;

/** The editable area (ProseMirror). */
export const EditorArea = styled.div<{ $rows: number; $maxRows: number }>`
  .ProseMirror {
    box-sizing: border-box;
    min-height: calc(
      ${({ $rows }: { $rows: number }) => $rows} * var(--text-box-line) + 2 *
        var(--space-xs)
    );
    max-height: calc(
      ${({ $maxRows }: { $maxRows: number }) => $maxRows} * var(--text-box-line) +
        2 * var(--space-xs)
    );
    overflow-y: auto;
    padding: var(--space-xs) var(--text-box-pad-x);
    outline: none;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .ProseMirror p {
    margin: 0;
  }

  .ProseMirror p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    height: 0;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  [data-disabled] & .ProseMirror {
    cursor: not-allowed;
  }
`;
