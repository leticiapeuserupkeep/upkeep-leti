import React, { forwardRef } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Popover as PopoverPrimitive } from 'radix-ui';
import { IconCrossSmall } from 'design-system/icons/outlined';
import {
  CloseButton,
  Description,
  Footer as FooterRoot,
  Header as HeaderRoot,
  HeaderText,
  Panel,
  Title,
} from './styled';
import type {
  PopoverContentProps,
  PopoverFooterProps,
  PopoverHeaderProps,
} from './types';

/** Holds open state: `open` + `onOpenChange` (controlled) or uncontrolled. */
const Root = PopoverPrimitive.Root;
/** The element that opens it; use `asChild` to wrap your own button. */
const Trigger = PopoverPrimitive.Trigger;
/** Positions the panel against another element than the trigger. */
const Anchor = PopoverPrimitive.Anchor;
/** Closes the popover; wrap a button with `asChild`. */
const Close = PopoverPrimitive.Close;

/** The floating panel (portaled). Opens below the trigger, left-aligned, 4px away. */
const Content = forwardRef<HTMLDivElement, PopoverContentProps>(
  (
    { size = 'md', side = 'bottom', align = 'start', sideOffset = 4, ...props },
    ref,
  ) => (
    <PopoverPrimitive.Portal>
      <Panel
        ref={ref}
        $size={size}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        {...props}
      />
    </PopoverPrimitive.Portal>
  ),
);
Content.displayName = 'Popover.Content';

/** Title, optional one-line description and optional ×. */
const Header = ({
  title,
  description,
  closable = false,
  closeLabel,
  ...props
}: PopoverHeaderProps) => (
  <HeaderRoot {...props}>
    <HeaderText>
      <Title>{title}</Title>
      {description ? <Description>{description}</Description> : null}
    </HeaderText>
    {closable ? (
      <PopoverPrimitive.Close asChild>
        <CloseButton type="button" aria-label={closeLabel}>
          <IconCrossSmall aria-hidden />
        </CloseButton>
      </PopoverPrimitive.Close>
    ) : null}
  </HeaderRoot>
);
Header.displayName = 'Popover.Header';

/** Actions, aligned to the right. Use `size="sm"` buttons here. */
const Footer = (props: PopoverFooterProps) => <FooterRoot {...props} />;
Footer.displayName = 'Popover.Footer';

/**
 * Popover: a floating panel anchored to a trigger, for a small task or extra
 * detail that should not leave the page (assign someone, pick a date range,
 * quick edit). Built on the headless Radix Popover: Esc and outside click
 * close it, focus moves in and returns to the trigger, it flips at screen edges.
 *
 * - `Content size`: sm 240 · md 320 (default) · lg 400px wide.
 * - Same surface as the Combobox, Select and Dropdown lists.
 * - `Header` (title, description, optional ×) and `Footer` (right-aligned
 *   actions, `size="sm"` buttons) are optional; the body is yours.
 *
 * For a list of choices use Dropdown or Select; for a hover hint use Tooltip.
 *
 * @example
 * <Popover.Root>
 *   <Popover.Trigger asChild><Button>Assign</Button></Popover.Trigger>
 *   <Popover.Content>
 *     <Popover.Header title="Assign technician" closable closeLabel="Close" />
 *     …
 *     <Popover.Footer><Button>Save</Button></Popover.Footer>
 *   </Popover.Content>
 * </Popover.Root>
 */
export const Popover = {
  Root,
  Trigger,
  Anchor,
  Close,
  Content,
  Header,
  Footer,
};

export { POPOVER_SIZES, POPOVER_WIDTH } from './constants';
export type {
  PopoverContentProps,
  PopoverHeaderProps,
  PopoverFooterProps,
  PopoverSize,
} from './types';
export default Popover;
