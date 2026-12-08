// eslint-disable-next-line import/no-extraneous-dependencies
import { Separator as SeparatorPrimitive } from 'radix-ui';
import styled from 'styled-components';
import type { DividerOrientation } from './types';

type Dir = { $orientation: DividerOrientation };

/** 1px rule in the neutral border color. */
const RULE = 'background-color: var(--color-border-neutral-rest);';

/** A plain line, no label. */
export const Line = styled(SeparatorPrimitive.Root)<Dir>`
  flex-shrink: 0;
  margin: 0;
  border: 0;
  ${RULE}
  ${({ $orientation }: Dir) =>
    $orientation === 'vertical'
      ? 'width: 1px; height: 100%; align-self: stretch;'
      : 'width: 100%; height: 1px;'}
`;

/** Line, label, line. */
export const Root = styled.div<Dir>`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  font-family: inherit;
  ${({ $orientation }: Dir) =>
    $orientation === 'vertical'
      ? 'flex-direction: column; height: 100%; align-self: stretch;'
      : 'flex-direction: row; width: 100%;'}
`;

/** `short` is the little stub when the label sits at the start or the end. */
export const Rule = styled.span<Dir & { $short: boolean }>`
  ${RULE}
  ${({ $orientation, $short }: Dir & { $short: boolean }) => {
    const main = $orientation === 'vertical' ? 'height' : 'width';
    const cross = $orientation === 'vertical' ? 'width' : 'height';
    return `
      ${cross}: 1px;
      ${
        $short
          ? `flex-grow: 0; flex-shrink: 0; flex-basis: var(--space-xs); ${main}: var(--space-xs);`
          : 'flex-grow: 1; flex-shrink: 1; flex-basis: 0; min-width: 0; min-height: 0;'
      }
    `;
  }}
`;

export const Label = styled.span<Dir>`
  flex-shrink: 0;
  padding: ${({ $orientation }: Dir) =>
    $orientation === 'vertical' ? 'var(--space-xs) 0' : '0 var(--space-xs)'};
`;
