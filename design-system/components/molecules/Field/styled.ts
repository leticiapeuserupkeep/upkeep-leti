import styled, { css } from 'styled-components';
import { FIELD_SIZE_CONFIG } from '../../utilities/FieldShell';
import type { FieldSize } from '../../utilities/FieldShell';
import type { FieldLabelPosition } from './types';

/** Space between label, control and message per size. */
const ROW_GAP: Record<FieldSize, string> = {
  sm: 'var(--space-2xs)', // 4px
  md: 'var(--space-xs)', // 8px
  lg: 'var(--space-xs)',
  xl: 'var(--space-xs)',
};

interface FieldRootProps {
  $position: FieldLabelPosition;
  $size: FieldSize;
  $labelWidth: string;
}

export const FieldRoot = styled.div<FieldRootProps>`
  min-width: 0;

  ${({ $position, $size, $labelWidth }: FieldRootProps) =>
    $position === 'left'
      ? css`
          display: grid;
          grid-template-columns: ${$labelWidth} minmax(0, 1fr);
          column-gap: var(--space-md);
          row-gap: var(--space-2xs);
          align-items: start;
        `
      : css`
          display: flex;
          flex-direction: column;
          gap: ${ROW_GAP[$size]};
        `}
`;

interface LabelRowProps {
  $position: FieldLabelPosition;
  $size: FieldSize;
}

export const LabelRow = styled.div<LabelRowProps>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2xs);
  min-width: 0;

  /* Beside the control, a one-line label centers on the control's height. */
  ${({ $position, $size }: LabelRowProps) =>
    $position === 'left' &&
    css`
      min-height: ${FIELD_SIZE_CONFIG[$size].height};
    `}
`;

/** Control and message stay together in the second column. */
export const ControlColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(
    --space-3xs
  ); /* message sits close to the control; no 2px space token */
  min-width: 0;
`;

/** Helper or error text under the control, inset to line up with the value. */
export const FieldMessage = styled.div`
  padding-left: var(--space-2xs); /* 4px */
`;
