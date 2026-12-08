import styled, { css } from 'styled-components';
import { AVATAR_SIZE, STACK_OVERLAP } from './constants';
import type { AvatarColor, AvatarSize } from './types';

/* Pill radius as a value: Radix Themes redefines --radius-full inside its root. */
const ROUND = '9999px';

export const Root = styled.span<{
  $size: AvatarSize;
  $color: AvatarColor | null;
  $stacked: boolean;
  $image: boolean;
}>`
  box-sizing: border-box;
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: ${ROUND};
  font-family: inherit;
  font-weight: var(--font-weight-regular);
  user-select: none;
  ${({ $size }: { $size: AvatarSize }) => css`
    width: ${AVATAR_SIZE[$size].box};
    height: ${AVATAR_SIZE[$size].box};
    font-size: ${AVATAR_SIZE[$size].fontSize};
    line-height: ${AVATAR_SIZE[$size].lineHeight};
  `}
  ${({ $color, $image }: { $color: AvatarColor | null; $image: boolean }) => {
    if ($image) {
      return css`
        background-color: var(--color-surface-neutral-soft-rest);
      `;
    }
    if ($color === null) {
      // No id and no explicit color: neutral, never a random color.
      return css`
        background-color: var(--color-surface-neutral-soft-rest);
        color: var(--color-text-subtle);
      `;
    }
    return css`
      background-color: var(--color-avatar-${String($color).padStart(2, '0')});
      color: var(--color-text-keep-white);
    `;
  }}
  ${({ $stacked }: { $stacked: boolean }) =>
    $stacked
      ? css`
          box-shadow: 0 0 0 2px var(--color-icon-keep-white);
        `
      : ''}

  &:focus-visible {
    outline: none;
    box-shadow: var(--control-ring-focus);
  }
`;

export const Image = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const Stack = styled.span`
  vertical-align: middle;
  /* Keeps the avatars' z-indexes inside the stack: they must not climb over
     sticky columns or other layers around it. */
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  min-width: 0;

  & > * + * {
    margin-left: ${STACK_OVERLAP};
  }
`;

/** "+N": same size as the avatars, neutral. */
export const More = styled.span<{ $size: AvatarSize }>`
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: ${ROUND};
  background-color: var(--color-surface-neutral-soft-rest);
  color: var(--color-text-default);
  font-family: inherit;
  box-shadow: 0 0 0 2px var(--color-icon-keep-white);
  ${({ $size }: { $size: AvatarSize }) => css`
    min-width: ${AVATAR_SIZE[$size].box};
    height: ${AVATAR_SIZE[$size].box};
    padding: 0 var(--space-2xs);
    font-size: ${AVATAR_SIZE[$size].fontSize};
    line-height: ${AVATAR_SIZE[$size].lineHeight};
    font-weight: var(--font-weight-regular);
  `}

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px var(--color-icon-keep-white),
      var(--control-ring-focus);
  }
`;
