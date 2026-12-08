// eslint-disable-next-line import/no-extraneous-dependencies
import { HoverCard } from 'radix-ui';
import styled, { css } from 'styled-components';
import { floatingMotion } from '../../utilities/motion';
import { THUMBNAIL_SIZE } from './constants';
import type { ThumbnailSize } from './types';

export const Root = styled.span<{ $size: ThumbnailSize }>`
  box-sizing: border-box;
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid var(--color-border-neutral-rest);
  border-radius: var(--radius-2xs);
  background-color: var(--color-surface-neutral-soft-rest);
  color: var(--color-icon-muted);
  font-family: inherit;
  user-select: none;
  ${({ $size }: { $size: ThumbnailSize }) => css`
    width: ${THUMBNAIL_SIZE[$size].box};
    height: ${THUMBNAIL_SIZE[$size].box};
  `}

  &:focus-visible {
    outline: none;
    box-shadow: var(--control-ring-focus);
  }
`;

export const Image = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

export const Stack = styled.span`
  vertical-align: middle;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2xs);
  min-width: 0;
`;

/** "+N": same square as the thumbnails. */
export const More = styled(Root)<{ $size: ThumbnailSize }>`
  color: var(--color-text-default);
  font-weight: var(--font-weight-medium);
  ${({ $size }: { $size: ThumbnailSize }) => css`
    font-size: ${THUMBNAIL_SIZE[$size].fontSize};
    line-height: ${THUMBNAIL_SIZE[$size].lineHeight};
  `}
`;

/** Enlarged image (tooltip and slider). */
export const Preview = styled.img`
  display: block;
  width: 100%;
  max-width: 180px;
  height: auto;
  border-radius: var(--radius-2xs);
  object-fit: cover;
`;

/** The "+N" slider: one image at a time with arrows. */
export const SliderPanel = styled(HoverCard.Content)`
  box-sizing: border-box;
  z-index: var(--layer-popover);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  width: 196px; /* 180px image + padding */
  padding: var(--space-xs);
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-4);
  font-family: inherit;
  outline: none;
  ${floatingMotion}

  /* The panel fades in a little slower so it reads as soft. */
  &[data-state='open'] {
    animation-duration: var(--motion-duration-slow);
  }
`;

export const SliderStage = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: var(--radius-2xs);
  background-color: var(--color-surface-neutral-soft-rest);

  & > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
  }
  /* The new image slides a few px and fades in while the old one fades out. */
  & > img[data-role='in'] {
    animation: slide-in var(--motion-duration-base) var(--motion-ease-out) both;
  }
  & > img[data-role='out'] {
    animation: slide-out var(--motion-duration-base) var(--motion-ease-in) both;
  }
  @keyframes slide-in {
    from {
      opacity: 0;
      transform: translateX(
        calc(var(--slide-dir, 1) * var(--motion-distance-md))
      );
    }
  }
  @keyframes slide-out {
    to {
      opacity: 0;
      transform: translateX(
        calc(var(--slide-dir, 1) * var(--motion-distance-md) * -1)
      );
    }
  }
`;

export const SliderEmpty = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: var(--color-icon-muted);
`;

export const SliderBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const SliderCount = styled.span`
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-subtle);
`;
