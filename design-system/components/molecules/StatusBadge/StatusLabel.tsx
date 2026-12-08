import React, { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { LabelText } from './LabelText';
import { STATUS_ICON_SIZE } from './constants';
import type { StatusLook } from './constants';

export interface StatusLabelProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  look: StatusLook;
  label: string;
  /** Hide the icon (very dense tables). @default false */
  hideIcon?: boolean;
  /** @default 'status-icon' */
  iconTestId?: string;
}

/** The status icon (20px, in the status color) and its label: no Badge. */
export const StatusLabel = forwardRef<HTMLSpanElement, StatusLabelProps>(
  (
    {
      look,
      label,
      hideIcon = false,
      iconTestId = 'status-icon',
      style,
      ...rest
    },
    ref,
  ) => (
    <span
      ref={ref}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-xs)',
        verticalAlign: 'middle',
        minWidth: 0,
        maxWidth: '100%',
        fontSize: 'var(--text-font-size-sm)',
        lineHeight: 'var(--text-line-height-sm)',
        ...style,
      }}
      {...rest}
    >
      {hideIcon ? null : (
        <span
          aria-hidden
          data-testid={iconTestId}
          style={{
            display: 'inline-flex',
            flexShrink: 0,
            width: STATUS_ICON_SIZE,
            height: STATUS_ICON_SIZE,
            color: look.color,
          }}
        >
          {React.cloneElement(
            look.icon as React.ReactElement<{
              width?: number;
              height?: number;
            }>,
            {
              width: STATUS_ICON_SIZE,
              height: STATUS_ICON_SIZE,
            },
          )}
        </span>
      )}
      <LabelText>{label}</LabelText>
    </span>
  ),
);
StatusLabel.displayName = 'StatusLabel';
