import styled, { css } from 'styled-components';
import { COLOR_STYLES, DOT_COLOR, DOT_SIZE, SIZE_CONFIG } from './constants';
import type { BadgeIntent, BadgeSize, BadgeStyle } from './types';

/*
 * Pill radius is written as a value, not var(--radius-full): inside the
 * Radix Themes root, Radix redefines --radius-full to 0px, which silently
 * squares every DS element that uses it (DES-587 finding; the DS token needs
 * a non-colliding name — tracked as a Phase 0 foundations task).
 */
const PILL = '9999px';

interface StyledBadgeProps {
  $variant: BadgeStyle;
  $intent: BadgeIntent;
  $size: BadgeSize;
}

export const StyledBadge = styled.span<StyledBadgeProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex-shrink: 0;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  border-radius: ${PILL};
  border: 1px solid transparent;
  font-family: inherit;
  font-weight: var(--font-weight-medium);

  ${({ $size }: StyledBadgeProps) => {
    const s = SIZE_CONFIG[$size];
    return css`
      height: ${s.height};
      padding: ${s.paddingY} ${s.paddingX};
      gap: ${s.gap};
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};
    `;
  }}

  ${({ $variant, $intent }: StyledBadgeProps) => {
    const c = COLOR_STYLES[$variant][$intent];
    return css`
      background-color: ${c.bg};
      border-color: ${c.border};
      color: ${c.text};
    `;
  }}
`;

export const BadgeLabel = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const BadgeIcon = styled.span<StyledBadgeProps>`
  display: inline-flex;
  flex-shrink: 0;

  ${({ $size, $variant, $intent }: StyledBadgeProps) => css`
    width: ${SIZE_CONFIG[$size].iconSize};
    height: ${SIZE_CONFIG[$size].iconSize};
    color: ${COLOR_STYLES[$variant][$intent].icon};
  `}

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

interface StyledDotProps {
  $intent: BadgeIntent;
  $size: 'sm' | 'md';
}

export const StyledDot = styled.span<StyledDotProps>`
  display: inline-block;
  flex-shrink: 0;
  border-radius: ${PILL};
  ${({ $intent, $size }: StyledDotProps) => css`
    width: ${DOT_SIZE[$size]};
    height: ${DOT_SIZE[$size]};
    background-color: ${DOT_COLOR[$intent]};
  `}
`;
