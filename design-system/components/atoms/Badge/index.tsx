import React, { forwardRef, useRef } from 'react';
import { TruncationTooltip } from '../../utilities/TruncationTooltip';
import { BadgeIcon, BadgeLabel, StyledBadge, StyledDot } from './styled';
import type { BadgeDotProps, BadgeProps } from './types';

/**
 * Compact, non-interactive label for status, priority or counts.
 * Matches the Figma Web Kit "Badge" component set (Style × Size × Intent).
 *
 * @example
 * <Badge intent="success">Active</Badge>
 * <Badge variant="solid" intent="danger" size="xs">Overdue</Badge>
 * <Badge variant="surface" intent="warning" leadingIcon={<IconPause />}>On hold</Badge>
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = 'soft',
      intent = 'base',
      size = 'sm',
      leadingIcon,
      children,
      ...rest
    },
    ref,
  ) => {
    const labelRef = useRef<HTMLSpanElement>(null);
    return (
      // DS rule: truncated text shows its full text in a tooltip.
      <TruncationTooltip content={children} textRef={labelRef}>
        <StyledBadge
          ref={ref}
          $variant={variant}
          $intent={intent}
          $size={size}
          {...rest}
        >
          {leadingIcon && (
            <BadgeIcon
              $variant={variant}
              $intent={intent}
              $size={size}
              aria-hidden
            >
              {leadingIcon}
            </BadgeIcon>
          )}
          <BadgeLabel ref={labelRef}>{children}</BadgeLabel>
        </StyledBadge>
      </TruncationTooltip>
    );
  },
);

Badge.displayName = 'Badge';

/**
 * Small colored dot. Use alone with a `label`, or next to text that already
 * says what it means.
 *
 * @example
 * <BadgeDot intent="danger" label="Unread" />
 */
export const BadgeDot = forwardRef<HTMLSpanElement, BadgeDotProps>(
  ({ intent = 'base', size = 'md', label, ...rest }, ref) => (
    <StyledDot
      ref={ref}
      $intent={intent}
      $size={size}
      {...(label
        ? { role: 'img', 'aria-label': label }
        : { 'aria-hidden': true })}
      {...rest}
    />
  ),
);

BadgeDot.displayName = 'BadgeDot';

export type { BadgeProps, BadgeDotProps } from './types';
