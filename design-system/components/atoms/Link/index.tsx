import React, { forwardRef } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Slot } from 'radix-ui';
import { IconSquareArrowTopRight } from 'design-system/icons/outlined';
import { Root } from './styled';
import type { LinkProps } from './types';

/**
 * A text link: goes somewhere (another page, an external site, a file).
 * Inherits the size of the text around it. For an action that does something
 * on the page, use Button.
 *
 * Pass `asChild` to wrap a router link and keep the style.
 *
 * @example
 * <Text>See the <Link href="/assets">asset list</Link>.</Text>
 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      intent = 'accent',
      underline = false,
      external = false,
      asChild = false,
      children,
      'aria-disabled': ariaDisabled,
      'data-testid': testId,
      ...rest
    },
    ref,
  ) => {
    const externalProps = external
      ? { target: '_blank', rel: 'noopener noreferrer' }
      : {};
    const icon = external ? <IconSquareArrowTopRight aria-hidden /> : null;
    const Comp = asChild ? Slot.Root : 'a';
    const disabled = ariaDisabled === true || ariaDisabled === 'true';
    return (
      <Root
        as={Comp}
        ref={ref}
        $intent={intent}
        $underline={underline}
        aria-disabled={ariaDisabled}
        tabIndex={disabled ? -1 : rest.tabIndex}
        data-testid={testId}
        {...externalProps}
        {...rest}
      >
        {asChild ? (
          children
        ) : (
          <>
            {children}
            {icon}
          </>
        )}
      </Root>
    );
  },
);
Link.displayName = 'Link';

export type { LinkProps, LinkIntent } from './types';
export default Link;
