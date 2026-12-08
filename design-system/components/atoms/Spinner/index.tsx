import React from 'react';
import styled, { keyframes } from 'styled-components';

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'fill';

export interface SpinnerProps {
  /** sm 12 · md 16 · lg 20px, or `fill` to take its box (inside a Button). @default 'md' */
  size?: SpinnerSize;
  /**
   * What is loading, for screen readers ("Loading work orders"). Leave it
   * out when the spinner sits inside something that already says it is busy
   * (a Button with aria-busy): it is then decorative.
   */
  label?: string;
  className?: string;
  'data-testid'?: string;
}

const PX: Record<Exclude<SpinnerSize, 'fill'>, string> = {
  sm: '12px',
  md: 'var(--size-xs)',
  lg: 'var(--size-sm)',
};

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

/**
 * An arc with a fading tail: a conic gradient (transparent to the text
 * color) masked to a 2px ring, turning at an even pace. Under reduced
 * motion it turns slower, never stops (it is the only sign of work).
 */
const Root = styled.span<{ $size: SpinnerSize }>`
  display: inline-block;
  flex-shrink: 0;
  width: ${({ $size }: { $size: SpinnerSize }) =>
    $size === 'fill' ? '100%' : PX[$size]};
  height: ${({ $size }: { $size: SpinnerSize }) =>
    $size === 'fill' ? '100%' : PX[$size]};
  aspect-ratio: 1;
  border-radius: 9999px;
  color: inherit;
  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    currentColor 300deg,
    transparent 360deg
  );
  --spinner-stroke: ${({ $size }: { $size: SpinnerSize }) =>
    $size === 'sm' ? '1.5px' : '2px'};
  -webkit-mask: radial-gradient(
    farthest-side,
    transparent calc(100% - var(--spinner-stroke)),
    #000 calc(100% - var(--spinner-stroke))
  );
  mask: radial-gradient(
    farthest-side,
    transparent calc(100% - var(--spinner-stroke)),
    #000 calc(100% - var(--spinner-stroke))
  );
  animation: ${spin} 800ms linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1600ms;
  }
`;

/**
 * Spinner: something is loading and we cannot say how long. An arc with a
 * fading tail in the current text color. Sizes sm 12 · md 16 · lg 20.
 *
 * DS rule 14: only for small things (a Button `loading`, an inline action,
 * a small area). Content that loads (tables, lists, cards, pages) shows
 * Skeletons instead, never a spinner.
 *
 * @example
 * <Spinner label="Loading work orders" />
 */
export const Spinner = ({
  size = 'md',
  label,
  className,
  'data-testid': testId,
}: SpinnerProps) => (
  <Root
    $size={size}
    className={className}
    data-testid={testId}
    {...(label
      ? { role: 'status', 'aria-label': label }
      : { 'aria-hidden': true })}
  />
);

export default Spinner;
