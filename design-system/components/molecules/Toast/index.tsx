import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useToasts } from './store';
import { IconCircleCheck } from 'design-system/icons/filled';
import { IconCircleInfo } from 'design-system/icons/filled';
import { IconExclamationTriangle } from 'design-system/icons/filled';
import { IconExclamationCircle } from 'design-system/icons/filled';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { Button, IconButton } from '../../atoms/Button';
import { Spinner } from '../../atoms/Spinner';
import {
  Actions,
  Body,
  Card,
  Header,
  Icon,
  Subtitle,
  Texts,
  Viewport,
} from './styled';
import type { ToastProps, ToastVariant } from './types';

const ICON: Record<ToastVariant, React.ReactNode> = {
  info: <IconCircleInfo aria-hidden />,
  success: <IconCircleCheck aria-hidden />,
  warning: <IconExclamationTriangle aria-hidden />,
  error: <IconExclamationCircle aria-hidden />,
  loading: <Spinner size="fill" />,
};

/**
 * One toast: status icon, message, optional subtitle and body, an optional
 * text action and a close (X). White panel, shadow 5, radius 8, slides in
 * from the right (slow motion) and out faster.
 *
 * Screens do not render it: they call `useToasts().addToast(...)` and
 * `ToastViewport` shows it.
 */
export const Toast = ({
  variant = 'info',
  header,
  subtitle,
  bodyContent,
  action,
  dismissable = true,
  onDismiss,
  dismissLabel = 'Dismiss',
  leaving = false,
  'data-testid': testId,
}: ToastProps) => (
  <Card
    $leaving={leaving}
    role={variant === 'error' ? 'alert' : 'status'}
    aria-live={variant === 'error' ? 'assertive' : 'polite'}
    data-variant={variant}
    data-testid={testId}
  >
    <Icon $variant={variant}>{ICON[variant]}</Icon>
    <Texts>
      <Header>{header}</Header>
      {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
      {bodyContent ? <Body>{bodyContent}</Body> : null}
    </Texts>
    {action || dismissable ? (
      <Actions>
        {action ? (
          // An action: blue text (DS rule 12).
          <Button
            variant="ghost"
            intent="base"
            size="sm"
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        ) : null}
        {dismissable && onDismiss ? (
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
        ) : null}
      </Actions>
    ) : null}
  </Card>
);

type StoreToast = ToastProps & { id: string };

/**
 * Renders the app's toasts with the DS Toast, from the local store in
 * `./store` (`useToasts().addToast(...)`, same shape as web-app's). Keeps a
 * toast mounted for its exit motion after the store drops it.
 *
 * Mount once, in the app layout.
 */
export const ToastViewport = ({
  label = 'Notifications',
}: {
  label?: string;
}) => {
  const { toasts } = useToasts() as unknown as { toasts: StoreToast[] };
  const [shown, setShown] = useState<Array<StoreToast & { leaving?: boolean }>>(
    [],
  );
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const live = new Set(toasts.map((t) => t.id));
    setShown((prev) => {
      const next = prev.map((t) =>
        live.has(t.id) ? t : { ...t, leaving: true },
      );
      toasts.forEach((t) => {
        if (!next.some((s) => s.id === t.id)) next.push(t);
      });
      return next;
    });
  }, [toasts]);

  // Drop leaving toasts once their exit motion is done (base duration).
  useEffect(() => {
    shown
      .filter((t) => t.leaving && !timers.current.has(t.id))
      .forEach((t) => {
        timers.current.set(
          t.id,
          setTimeout(() => {
            timers.current.delete(t.id);
            setShown((prev) => prev.filter((s) => s.id !== t.id));
          }, 200),
        );
      });
  }, [shown]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (typeof document === 'undefined') return null;
  return createPortal(
    <Viewport role="region" aria-label={label} data-testid="toast-viewport">
      {shown.map(({ id, leaving, ...t }) => (
        <li key={id}>
          <Toast
            {...t}
            leaving={leaving}
            data-testid={`toast-${t.variant ?? 'info'}`}
          />
        </li>
      ))}
    </Viewport>,
    document.body,
  );
};

export type { ToastProps, ToastVariant, ToastAction } from './types';
export { useToasts, addToast, removeToast } from './store';
export type { NewToast } from './store';
export default Toast;
