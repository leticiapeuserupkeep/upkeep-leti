import React, { forwardRef } from 'react';
import { IconCircleCheck } from 'design-system/icons/outlined';
import { IconCircleInfo } from 'design-system/icons/outlined';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { IconExclamationCircle } from 'design-system/icons/outlined';
import { IconExclamationTriangle } from 'design-system/icons/outlined';
import { IconButton } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { Body, DismissBox, IconBox, Root } from './styled';
import type { AlertProps, AlertVariant } from './types';

const ICON: Record<AlertVariant, React.ReactNode> = {
  info: <IconCircleInfo aria-hidden />,
  success: <IconCircleCheck aria-hidden />,
  warning: <IconExclamationTriangle aria-hidden />,
  error: <IconExclamationCircle aria-hidden />,
};

/**
 * A message that stays in the page, next to the content it is about: a note
 * (info), a confirmation (success), something to watch (warning) or a problem
 * (error). Soft status surface and border, status icon, optional title, text
 * and optional close.
 *
 * Errors are announced right away (`role="alert"`), the rest politely
 * (`role="status"`). For a short message that disappears by itself use Toast.
 *
 * @example
 * <Alert variant="warning" title="Parts running low">
 *   Three parts are under their minimum quantity.
 * </Alert>
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      variant = 'info',
      title,
      children,
      dismissible = false,
      onDismiss,
      dismissLabel = 'Dismiss',
      'data-testid': testId,
      ...rest
    },
    ref,
  ) => {
    return (
      <Root
        ref={ref}
        $variant={variant}
        role={variant === 'error' ? 'alert' : 'status'}
        data-variant={variant}
        data-testid={testId}
        {...rest}
      >
        <IconBox $variant={variant}>{ICON[variant]}</IconBox>
        <Body>
          {title ? (
            <Text variant="labelSm" color="default" as="div">
              {title}
            </Text>
          ) : null}
          {children ? (
            <Text variant="bodySm" color="default" as="div">
              {children}
            </Text>
          ) : null}
        </Body>
        {dismissible && onDismiss ? (
          <DismissBox>
            <IconButton
              variant="ghost"
              intent="neutral"
              size="sm"
              icon={<IconCrossSmall />}
              aria-label={dismissLabel}
              tooltip={false}
              onClick={onDismiss}
              data-testid={testId ? `${testId}-dismiss` : undefined}
            />
          </DismissBox>
        ) : null}
      </Root>
    );
  },
);
Alert.displayName = 'Alert';

export type { AlertProps, AlertVariant } from './types';
export default Alert;
