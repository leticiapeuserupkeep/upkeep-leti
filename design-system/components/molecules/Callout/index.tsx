import React, { forwardRef } from 'react';
import { IconCircleCheck } from 'design-system/icons/outlined';
import { IconCircleInfo } from 'design-system/icons/outlined';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { IconExclamationCircle } from 'design-system/icons/outlined';
import { IconExclamationTriangle } from 'design-system/icons/outlined';
import { IconButton } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { IconBox, Message, Root } from './styled';
import type { CalloutEmphasis, CalloutProps } from './types';

const ICON: Record<CalloutEmphasis, React.ReactNode> = {
  base: <IconCircleInfo aria-hidden />,
  neutral: <IconCircleInfo aria-hidden />,
  success: <IconCircleCheck aria-hidden />,
  caution: <IconExclamationTriangle aria-hidden />,
  danger: <IconExclamationCircle aria-hidden />,
};

/**
 * A short, highlighted message with an icon: a tip, a heads-up, a result.
 * One line of text, no title and no actions. Emphasis base (blue ✦) /
 * neutral / success / caution / danger; sizes md ✦ and sm. For a longer
 * message with a title use Alert; for a page-wide one with buttons use
 * Banner; for one that disappears use Toast.
 *
 * Danger is announced right away (`role="alert"`), the rest politely
 * (`role="status"`).
 *
 * @example
 * <Callout emphasis="caution">Photos over 10 MB are resized.</Callout>
 */
export const Callout = forwardRef<HTMLDivElement, CalloutProps>(
  (
    {
      emphasis = 'base',
      size = 'md',
      children,
      icon,
      dismissible = false,
      onDismiss,
      dismissLabel = 'Dismiss',
      'data-testid': testId,
      ...rest
    },
    ref,
  ) => {
    const leading = icon === undefined ? ICON[emphasis] : icon;
    return (
      <Root
        ref={ref}
        $emphasis={emphasis}
        $size={size}
        role={emphasis === 'danger' ? 'alert' : 'status'}
        data-emphasis={emphasis}
        data-testid={testId}
        {...rest}
      >
        {leading ? <IconBox>{leading}</IconBox> : null}
        <Message>
          <Text variant="bodySm" color="default" as="div">
            {children}
          </Text>
        </Message>
        {dismissible && onDismiss ? (
          <IconButton
            variant="ghost"
            intent="neutral"
            size="xs"
            icon={<IconCrossSmall />}
            aria-label={dismissLabel}
            tooltip={false}
            onClick={onDismiss}
            data-testid={testId ? `${testId}-dismiss` : undefined}
          />
        ) : null}
      </Root>
    );
  },
);
Callout.displayName = 'Callout';

export { CALLOUT_EMPHASES } from './constants';
export type { CalloutEmphasis, CalloutProps, CalloutSize } from './types';
export default Callout;
