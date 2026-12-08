import styled from 'styled-components';
import type { LinkIntent } from './types';

/**
 * Inline text link: takes the font of the text around it, so it never breaks
 * a line the way a Button would. Underline on hover, or always.
 */
export const Root = styled.a<{ $intent: LinkIntent; $underline: boolean }>`
  display: inline;
  font: inherit;
  cursor: pointer;
  border-radius: var(--radius-2xs);
  color: ${({ $intent }: { $intent: LinkIntent }) =>
    $intent === 'neutral'
      ? 'var(--color-text-default)'
      : 'var(--color-text-accent)'};
  text-decoration: ${({ $underline }: { $underline: boolean }) =>
    $underline ? 'underline' : 'none'};
  text-underline-offset: 2px;
  transition: color var(--motion-duration-fast) var(--motion-ease-standard);

  &:hover {
    text-decoration: underline;
    ${({ $intent }: { $intent: LinkIntent }) =>
      $intent === 'neutral'
        ? 'color: var(--color-text-subtle);'
        : 'color: var(--color-text-accent-strong);'}
  }

  &:focus-visible {
    outline: 2px solid var(--color-border-accent-soft-rest);
    outline-offset: 2px;
  }

  &[aria-disabled='true'] {
    color: var(--color-text-muted);
    pointer-events: none;
    text-decoration: none;
  }

  & > svg {
    display: inline-block;
    width: 1em;
    height: 1em;
    margin-inline-start: var(--space-3xs);
    vertical-align: -0.125em;
  }
`;
