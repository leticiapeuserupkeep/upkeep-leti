import styled, { css, keyframes } from 'styled-components';
import type { ToastVariant } from './types';

const enter = keyframes`
  from { opacity: 0; transform: translateX(var(--motion-distance-md)) scale(var(--motion-scale-enter)); }
  to { opacity: 1; transform: none; }
`;
const leave = keyframes`
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateX(var(--motion-distance-md)); }
`;

/** Top right, newest at the bottom, above everything (as the old ToastStack). */
export const Viewport = styled.ol`
  position: fixed;
  top: var(--space-md);
  right: var(--space-md);
  z-index: 999999;
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  width: min(360px, calc(100vw - 2 * var(--space-md)));
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;

  & > li {
    pointer-events: auto;
  }
`;

export const Card = styled.div<{ $leaving: boolean }>`
  box-sizing: border-box;
  display: flex;
  align-items: flex-start;
  gap: var(--space-xs);
  width: 100%;
  padding: var(--space-sm);
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-5);
  color: var(--color-text-default);
  font-family: inherit;
  animation: ${enter} var(--motion-duration-slow) var(--motion-ease-out) both;

  ${({ $leaving }: { $leaving: boolean }) =>
    $leaving &&
    css`
      animation: ${leave} var(--motion-duration-base) var(--motion-ease-in) both;
    `}
`;

const ICON_COLOR: Record<ToastVariant, string> = {
  info: 'var(--color-icon-subtle)',
  success: 'var(--color-icon-success)',
  warning: 'var(--color-icon-warning)',
  error: 'var(--color-icon-error)',
  loading: 'var(--color-icon-subtle)',
};

export const Icon = styled.span<{ $variant: ToastVariant }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-sm); /* 20px */
  height: var(--text-line-height-sm);
  color: ${({ $variant }: { $variant: ToastVariant }) => ICON_COLOR[$variant]};

  & > svg {
    width: var(--size-sm);
    height: var(--size-sm);
  }
`;

export const Texts = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  gap: var(--space-3xs);
  overflow-wrap: anywhere;
`;

export const Header = styled.p`
  margin: 0;
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  font-weight: var(--font-weight-medium);
`;

export const Subtitle = styled.p`
  margin: 0;
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  color: var(--color-text-muted);
`;

export const Body = styled.p`
  margin: 0;
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  color: var(--color-text-subtle);
`;

export const Actions = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--space-2xs);
  margin-block: -2px;
`;
