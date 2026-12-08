import styled from 'styled-components';
import { CALLOUT_COLORS, CALLOUT_SIZE } from './constants';
import type { CalloutEmphasis, CalloutSize } from './types';

type RootProps = { $emphasis: CalloutEmphasis; $size: CalloutSize };

/** A short highlighted message: soft surface with a hairline border; flat. */
export const Root = styled.div<RootProps>`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
  font-family: inherit;
  ${({ $emphasis, $size }: RootProps) => {
    const c = CALLOUT_COLORS[$emphasis];
    const s = CALLOUT_SIZE[$size];
    return `
      gap: ${s.gap};
      padding: ${s.padding};
      border-radius: ${s.radius};
      background-color: ${c.bg};
      border: 1px solid ${c.border};
      color: ${c.text};
      --callout-icon: ${c.icon};
      --callout-tile: ${c.tile};
      --callout-tile-size: ${s.tile};
    `;
  }}
`;

/** 16px icon centered in a tile tinted with the status hover surface (as in Alert and Banner). */
export const IconBox = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--callout-tile-size);
  height: var(--callout-tile-size);
  border-radius: var(--radius-xs);
  background-color: var(--callout-tile);
  color: var(--callout-icon);

  & > svg {
    width: var(--size-xs);
    height: var(--size-xs);
  }
`;

export const Message = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;
