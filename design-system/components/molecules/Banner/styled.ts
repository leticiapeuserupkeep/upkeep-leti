import styled from 'styled-components';
import { BANNER_COLORS } from './constants';
import type { BannerIntent } from './types';

/** Full-width soft status surface; no border, flat, no shadow. */
export const Root = styled.div<{ $intent: BannerIntent }>`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-md);
  width: 100%;
  padding: var(--space-sm);
  border-radius: var(--radius-xs);
  font-family: inherit;
  ${({ $intent }: { $intent: BannerIntent }) => {
    const c = BANNER_COLORS[$intent];
    return `
      background-color: ${c.bg};
      color: ${c.text};
      --banner-icon: ${c.icon};
      --banner-tile: ${c.tile};
    `;
  }}
`;

export const Leading = styled.div`
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: var(--space-sm);
  min-width: 0;
`;

/** 16px icon centered in a 40px tile tinted with the status hover surface (same as Alert). */
export const IconBox = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--size-xl);
  height: var(--size-xl);
  border-radius: var(--radius-xs);
  background-color: var(--banner-tile);
  color: var(--banner-icon);

  & > svg {
    width: var(--size-xs);
    height: var(--size-xs);
  }
`;

export const Text = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

export const Trailing = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--space-xs);
`;
