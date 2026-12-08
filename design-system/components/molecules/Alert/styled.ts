import styled from 'styled-components';
import { ALERT_TOKEN } from './constants';
import type { AlertVariant } from './types';

/** Soft status surface with its own border; flat, no shadow. */
export const Root = styled.div<{ $variant: AlertVariant }>`
  box-sizing: border-box;
  display: flex;
  align-items: flex-start;
  gap: var(--space-sm);
  width: 100%;
  padding: var(--space-md);
  border-radius: var(--radius-xs);
  font-family: inherit;
  ${({ $variant }: { $variant: AlertVariant }) => {
    const t = ALERT_TOKEN[$variant];
    return `
      background-color: var(--color-surface-${t}-soft-rest);
      border: 1px solid var(--color-border-${
        $variant === 'info' ? 'accent-soft' : t
      }-rest);
      color: var(--color-text-default);
      --alert-icon: var(--color-icon-${t});
    `;
  }}
`;

/** 16px icon centered in a 40px tile tinted with the status hover surface. */
export const IconBox = styled.span<{ $variant: AlertVariant }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--size-xl);
  height: var(--size-xl);
  border-radius: var(--radius-xs);
  background-color: var(
    --color-surface-${({ $variant }: { $variant: AlertVariant }) => ALERT_TOKEN[$variant]}-soft-hover
  );
  color: var(--alert-icon);

  & > svg {
    width: var(--size-xs);
    height: var(--size-xs);
  }
`;

export const Body = styled.div`
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  flex-direction: column;
  gap: 0;
`;

export const DismissBox = styled.span`
  display: inline-flex;
  flex-shrink: 0;
`;
