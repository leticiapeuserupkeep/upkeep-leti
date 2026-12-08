// eslint-disable-next-line import/no-extraneous-dependencies
import { Slider as SliderPrimitive } from 'radix-ui';
import styled from 'styled-components';
import { SLIDER_METRICS, SLIDER_VERTICAL_LENGTH } from './constants';
import type { SliderSize } from './types';

type SizeProps = { $size: SliderSize };

const metrics = ({ $size }: SizeProps) => SLIDER_METRICS[$size];

export const Root = styled(SliderPrimitive.Root)<SizeProps>`
  position: relative;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  touch-action: none;
  user-select: none;
  font-family: inherit;

  &[data-orientation='horizontal'] {
    width: 100%;
    height: ${({ $size }: SizeProps) => metrics({ $size }).thumb}px;
  }

  &[data-orientation='vertical'] {
    flex-direction: column;
    justify-content: center;
    width: ${({ $size }: SizeProps) => metrics({ $size }).thumb}px;
    height: 100%;
    min-height: ${SLIDER_VERTICAL_LENGTH}px;
  }

  &[data-disabled] {
    cursor: not-allowed;
  }
`;

/** Soft track with a hairline border; flat, no shadow. */
export const Track = styled(SliderPrimitive.Track)<SizeProps>`
  position: relative;
  flex-grow: 1;
  box-sizing: border-box;
  border-radius: 9999px;
  background-color: var(--color-surface-neutral-soft-rest);
  border: 1px solid var(--color-border-neutral-rest);

  &[data-orientation='horizontal'] {
    height: ${({ $size }: SizeProps) => metrics({ $size }).track}px;
  }

  &[data-orientation='vertical'] {
    width: ${({ $size }: SizeProps) => metrics({ $size }).track}px;
    height: 100%;
  }
`;

export const Range = styled(SliderPrimitive.Range)`
  position: absolute;
  border-radius: inherit;
  background-color: var(--color-surface-accent-strong-rest);

  &[data-orientation='horizontal'] {
    height: 100%;
  }

  &[data-orientation='vertical'] {
    width: 100%;
  }

  &[data-disabled] {
    background-color: var(--color-surface-neutral-strong-rest);
    opacity: 0.5;
  }
`;

/** Small rounded square, light fill with a neutral border. */
export const Thumb = styled(SliderPrimitive.Thumb)<SizeProps>`
  display: block;
  box-sizing: border-box;
  width: ${({ $size }: SizeProps) => metrics({ $size }).thumb}px;
  height: ${({ $size }: SizeProps) => metrics({ $size }).thumb}px;
  border-radius: ${({ $size }: SizeProps) => metrics({ $size }).radius}px;
  background-color: var(--color-surface-neutral-contrast-light);
  border: 1px solid var(--color-surface-neutral-strong-rest);
  cursor: grab;
  transition: border-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    background-color var(--motion-duration-fast) var(--motion-ease-standard);

  &:hover {
    border-color: var(--color-surface-neutral-strong-hover);
  }

  &:active {
    cursor: grabbing;
    border-color: var(--color-surface-neutral-strong-active);
  }

  &:focus-visible {
    outline: 2px solid var(--color-border-accent-soft-rest);
    outline-offset: 2px;
  }

  &[data-disabled] {
    cursor: not-allowed;
    border-color: var(--color-border-neutral-rest);
  }
`;
