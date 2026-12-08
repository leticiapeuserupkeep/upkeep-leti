// eslint-disable-next-line import/no-extraneous-dependencies
import { Accordion as AccordionPrimitive } from 'radix-ui';
import styled, { keyframes } from 'styled-components';

export const Root = styled(AccordionPrimitive.Root)`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-family: inherit;
`;

export const Item = styled(AccordionPrimitive.Item)`
  border-radius: var(--radius-xs);

  &[data-disabled] {
    opacity: 0.5;
  }
`;

/**
 * The header row. The row is the hover/focus surface; the Trigger is stretched
 * over it so a click anywhere opens the item, while the optional action button
 * (a sibling, not inside the Trigger) stays clickable above it.
 */
export const Header = styled(AccordionPrimitive.Header)`
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  box-sizing: border-box;
  margin: 0;
  padding: var(--space-sm);
  border-radius: var(--radius-xs);
  font: inherit;
  line-height: var(--text-line-height-sm);
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-standard);

  &:hover:not([data-disabled]) {
    background-color: var(--color-background-subtle);
  }

  /* xl: roomier rows, 20px above and below the title. */
  [data-size='xl'] & {
    padding-block: var(--space-lg);
  }
`;

/**
 * The chevron is the button: a 24px ghost icon button that opens and closes
 * the item. Its hit area is stretched over the whole header row, so a click
 * anywhere on the row does the same. It is named by the title (aria-labelledby).
 */
export const Trigger = styled(AccordionPrimitive.Trigger)`
  position: static;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--color-icon-default);
  cursor: pointer;
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    box-shadow var(--motion-duration-fast) var(--motion-ease-standard);

  & > svg {
    width: var(--size-xs);
    height: var(--size-xs);
    transition: transform var(--motion-duration-base)
      var(--motion-ease-standard);
  }

  &[data-state='open'] > svg {
    transform: rotate(180deg);
  }

  /* Stretch the hit area over the whole row. */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius-xs);
  }

  /* The row is hovered anywhere: the chevron button shows its own chip. */
  &:hover:not([data-disabled]) {
    background-color: var(--color-surface-neutral-soft-rest);
  }

  &:focus-visible {
    outline: 2px solid var(--color-border-accent-soft-rest);
    outline-offset: 2px;
  }

  &[data-disabled] {
    cursor: not-allowed;
  }
`;

/** Badge and chevron sit beside the Trigger; clicks fall through to it. */
export const Aside = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--space-xs);
  pointer-events: none;
`;

/** Sits above the stretched Trigger so it keeps its own click. */
export const Action = styled.span`
  position: relative;
  z-index: 1;
  display: inline-flex;
  flex-shrink: 0;
  gap: var(--space-xs);
`;

export const Icon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: var(--color-icon-default);

  & > svg {
    width: 18px;
    height: 18px;
  }
`;

export const Title = styled.span`
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
`;

const open = keyframes`
  from { height: 0; }
  to { height: var(--radix-accordion-content-height); }
`;
const close = keyframes`
  from { height: var(--radix-accordion-content-height); }
  to { height: 0; }
`;

export const Content = styled(AccordionPrimitive.Content)`
  overflow: hidden;

  &[data-state='open'] {
    animation: ${open} var(--motion-duration-base) var(--motion-ease-standard);
  }

  &[data-state='closed'] {
    animation: ${close} var(--motion-duration-base) var(--motion-ease-standard);
  }
`;

/** Content container: 16px padding on all sides. */
export const Body = styled.div`
  padding: var(--space-md);
`;
