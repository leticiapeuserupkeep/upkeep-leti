import React, { forwardRef } from 'react';
import { IconCircleCheck } from 'design-system/icons/outlined';
import { IconCircleInfo } from 'design-system/icons/outlined';
import { IconClock } from 'design-system/icons/outlined';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { IconExclamationTriangle } from 'design-system/icons/outlined';
import { IconSiren } from 'design-system/icons/outlined';
import { Button, IconButton } from '../../atoms/Button';
import { Text as DsText } from '../../atoms/Text';
import { IconBox, Leading, Root, Text, Trailing } from './styled';
import type { BannerIntent, BannerProps } from './types';

const ICON: Record<BannerIntent, React.ReactNode> = {
  accent: <IconCircleInfo aria-hidden />,
  accentStrong: <IconCircleInfo aria-hidden />,
  neutral: <IconCircleInfo aria-hidden />,
  success: <IconCircleCheck aria-hidden />,
  warning: <IconExclamationTriangle aria-hidden />,
  onHold: <IconClock aria-hidden />,
  error: <IconSiren aria-hidden />,
};

/**
 * A full-width message at the top of a page or section: system feedback
 * (accent, solid blue, gray, success, warning, on hold, error) with optional actions and close.
 * Text is the default color and the icon sits in a status-tinted tile (as in Alert); on the right sit up to two small buttons (a
 * text one, then an outlined one) and the close.
 *
 * Errors are announced right away (`role="alert"`), the rest politely
 * (`role="status"`). For a note inside content use Alert; for a message that
 * disappears by itself use Toast.
 *
 * @example
 * <Banner
 *   intent="warning"
 *   title="Parts running low"
 *   secondaryAction={{ label: 'Later' }}
 *   primaryAction={{ label: 'Reorder', onClick: reorder }}
 *   dismissible
 *   onDismiss={hide}
 * >
 *   Three parts are under their minimum quantity.
 * </Banner>
 */
export const Banner = forwardRef<HTMLDivElement, BannerProps>(
  (
    {
      intent = 'accent',
      title,
      children,
      icon,
      secondaryAction,
      primaryAction,
      dismissible = false,
      onDismiss,
      dismissLabel = 'Dismiss',
      'data-testid': testId,
      ...rest
    },
    ref,
  ) => {
    const strong = intent === 'accentStrong';
    const hasTrailing =
      Boolean(secondaryAction) ||
      Boolean(primaryAction) ||
      (dismissible && Boolean(onDismiss));
    return (
      <Root
        ref={ref}
        $intent={intent}
        role={intent === 'error' ? 'alert' : 'status'}
        data-intent={intent}
        data-testid={testId}
        {...rest}
      >
        <Leading>
          <IconBox>{icon ?? ICON[intent]}</IconBox>
          <Text>
            {title ? (
              <DsText
                variant="labelSm"
                color={strong ? 'keepWhite' : 'default'}
                as="div"
              >
                {title}
              </DsText>
            ) : null}
            {children ? (
              <DsText
                variant="bodySm"
                color={strong ? 'keepWhite' : 'default'}
                as="div"
              >
                {children}
              </DsText>
            ) : null}
          </Text>
        </Leading>
        {hasTrailing ? (
          <Trailing>
            {secondaryAction ? (
              <Button
                variant={strong ? 'soft' : 'ghost'}
                intent="neutral"
                size="sm"
                disabled={secondaryAction.disabled}
                onClick={secondaryAction.onClick}
                data-testid={testId ? `${testId}-secondary` : undefined}
              >
                {secondaryAction.label}
              </Button>
            ) : null}
            {primaryAction ? (
              <Button
                variant={strong ? 'soft' : 'outline'}
                intent="neutral"
                size="sm"
                disabled={primaryAction.disabled}
                onClick={primaryAction.onClick}
                data-testid={testId ? `${testId}-primary` : undefined}
              >
                {primaryAction.label}
              </Button>
            ) : null}
            {dismissible && onDismiss ? (
              <IconButton
                variant={strong ? 'soft' : 'ghost'}
                intent="neutral"
                size="sm"
                icon={<IconCrossSmall />}
                aria-label={dismissLabel}
                tooltip={false}
                onClick={onDismiss}
                data-testid={testId ? `${testId}-dismiss` : undefined}
              />
            ) : null}
          </Trailing>
        ) : null}
      </Root>
    );
  },
);
Banner.displayName = 'Banner';

export { BANNER_INTENTS } from './constants';
export type { BannerAction, BannerIntent, BannerProps } from './types';
export default Banner;
