import styled, { css } from 'styled-components';
import { SIZE_CONFIG } from './constants';
import type { ButtonSize, VariantStyle } from './types';

interface StyledButtonBaseProps {
  $palette: VariantStyle;
  $size: ButtonSize;
  $iconOnly?: boolean;
}

export const StyledButtonBase = styled.button<StyledButtonBaseProps>`
  /* Reset */
  margin: 0;
  border: none;
  font-family: inherit;
  text-decoration: none;
  cursor: pointer;
  user-select: none;

  /* Layout */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex-shrink: 0;
  max-width: 100%;

  /* Typography — all button text uses medium weight */
  font-weight: var(--font-weight-medium);

  /* Transition */
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    border-color var(--motion-duration-fast) var(--motion-ease-standard),
    color var(--motion-duration-fast) var(--motion-ease-standard),
    box-shadow var(--motion-duration-fast) var(--motion-ease-standard);

  /* Dynamic size */
  ${({ $size, $iconOnly }: StyledButtonBaseProps) => {
    const s = SIZE_CONFIG[$size];
    return css`
      height: ${s.height};
      font-size: ${s.fontSize};
      line-height: ${s.lineHeight};
      border-radius: ${s.borderRadius};
      gap: ${s.gap};
      ${$iconOnly
        ? css`
            width: ${s.height};
            padding: 0;
          `
        : css`
            padding: ${s.paddingY} ${s.paddingX};
          `}
    `;
  }}

  /* Dynamic variant */
  ${({ $palette: v }: StyledButtonBaseProps) => {
    return css`
      background-color: ${v.bg};
      color: ${v.text};
      border: 1px solid ${v.border};

      & svg {
        color: ${v.icon};
      }

      &:hover:not(:disabled) {
        background-color: ${v.bgHover};
        border-color: ${v.borderHover};
        ${v.textHover ? `color: ${v.textHover};` : ''}

        ${v.iconHover ? `& svg { color: ${v.iconHover}; }` : ''}
      }

      &:active:not(:disabled) {
        background-color: ${v.bgActive};
        border-color: ${v.borderActive};
        ${v.textActive ? `color: ${v.textActive};` : ''}

        ${v.iconActive ? `& svg { color: ${v.iconActive}; }` : ''}
      }

      &:disabled {
        background-color: ${v.bgDisabled};
        color: ${v.textDisabled};
        border-color: ${v.borderDisabled};
        cursor: not-allowed;

        & svg {
          color: ${v.iconDisabled};
        }
      }
    `;
  }}

  &[data-loading] {
    cursor: progress;
  }

  /* Focus ring */
  &:focus-visible {
    outline: 2px solid var(--color-border-accent-soft-rest);
    outline-offset: 2px;
  }
`;

interface IconWrapperProps {
  $size: ButtonSize;
}

export const IconWrapper = styled.span<IconWrapperProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  ${({ $size }: IconWrapperProps) => {
    const s = SIZE_CONFIG[$size];
    return css`
      width: ${s.iconSize};
      height: ${s.iconSize};

      & > svg {
        width: 100%;
        height: 100%;
      }
    `;
  }}
`;

/** Label: one line; truncates with an ellipsis (and a tooltip) when constrained. */
export const ButtonLabel = styled.span`
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;
