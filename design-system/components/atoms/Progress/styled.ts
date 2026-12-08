// eslint-disable-next-line import/no-extraneous-dependencies
import { Progress as ProgressPrimitive } from 'radix-ui';
import styled, { keyframes } from 'styled-components';
import { PROGRESS_HEIGHT } from './constants';
import type { ProgressSize } from './types';

export const Wrapper = styled.div`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  width: 100%;
  font-family: inherit;
`;

export const Header = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-sm);
`;

/** Soft track with a flat accent fill; no gradient, no shadow. */
export const Track = styled(ProgressPrimitive.Root)<{ $size: ProgressSize }>`
  position: relative;
  overflow: hidden;
  width: 100%;
  height: ${({ $size }: { $size: ProgressSize }) => PROGRESS_HEIGHT[$size]};
  border-radius: 9999px;
  background-color: var(--color-surface-neutral-soft-hover);
  /* Keeps the rounded clip stable while the fill moves. */
  transform: translateZ(0);
`;

const slide = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(250%); }
`;

/**
 * The fill is full width and moves with transform (never width), so it
 * animates without layout. Indeterminate: a 40% piece sliding across; under
 * reduced motion it keeps moving, slower, as it is the only sign of work.
 */
export const Indicator = styled(ProgressPrimitive.Indicator)`
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background-color: var(--color-surface-accent-strong-rest);
  transition: transform var(--motion-duration-slow) var(--motion-ease-standard);

  &[data-state='indeterminate'] {
    width: 40%;
    transition: none;
    animation: ${slide} 1400ms var(--motion-ease-standard) infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &[data-state='indeterminate'] {
      animation-duration: 2800ms;
    }
  }
`;
