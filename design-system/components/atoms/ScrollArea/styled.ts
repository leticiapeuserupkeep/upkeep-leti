import styled from 'styled-components';
// eslint-disable-next-line import/no-extraneous-dependencies
import { ScrollArea as ScrollAreaPrimitive } from 'radix-ui';

export const Root = styled(ScrollAreaPrimitive.Root)`
  position: relative;
  overflow: hidden;
  min-height: 0;
`;

export const Viewport = styled(ScrollAreaPrimitive.Viewport)`
  width: 100%;
  height: 100%;
  max-height: inherit;
  border-radius: inherit;
`;

/** 8px hit area around a 4px thumb: easy to grab, light to look at. */
export const Bar = styled(ScrollAreaPrimitive.Scrollbar)`
  display: flex;
  box-sizing: border-box;
  padding: 2px;
  user-select: none;
  touch-action: none;
  transition: opacity var(--motion-duration-fast) var(--motion-ease-standard);

  &[data-orientation='vertical'] {
    width: var(--space-xs);
    flex-direction: column;
  }

  &[data-orientation='horizontal'] {
    height: var(--space-xs);
    flex-direction: row;
  }

  &[data-state='visible'] {
    opacity: 1;
  }

  &[data-state='hidden'] {
    opacity: 0;
  }
`;

export const Thumb = styled(ScrollAreaPrimitive.Thumb)`
  position: relative;
  flex: 1;
  border-radius: 3px;
  background-color: var(--color-surface-neutral-strong-rest);
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-standard);

  &:hover {
    background-color: var(--color-surface-neutral-strong-hover);
  }
`;

export const Corner = styled(ScrollAreaPrimitive.Corner)`
  background-color: transparent;
`;
