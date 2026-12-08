import React, { forwardRef } from 'react';
import { PriorityFlag } from './PriorityFlag';
import { StatusLabel } from './StatusLabel';
import {
  FALLBACK_LOOK,
  REQUEST_STATUS_LOOK,
  WORK_ORDER_STATUS_LOOK,
} from './constants';
import type { StatusLook } from './constants';
import type { StatusBadgeProps } from './types';

/**
 * Work order status, request status and priority, shown the same way on every
 * screen (lists, drawers, dropdowns, forms): the status icon in its color plus
 * the label, and priority as a 20px colored flag. **Not a Badge.** Icons and
 * colors follow the Work Orders list; do not add new ones.
 *
 * @example
 * <StatusBadge kind="workOrder" value="inProgress" label={t('inProgress')} />
 * <StatusBadge kind="priority" value="HIGH" label={t('high')} />
 */
export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ kind, value, label, hideIcon = false, ...rest }, ref) => {
    const testId = (rest as { 'data-testid'?: string })['data-testid'];
    if (kind === 'priority') {
      return (
        <PriorityFlag
          ref={ref}
          value={value}
          label={label}
          data-testid={testId}
        />
      );
    }
    const looks: Record<string, StatusLook> =
      kind === 'request' ? REQUEST_STATUS_LOOK : WORK_ORDER_STATUS_LOOK;
    return (
      <StatusLabel
        ref={ref}
        look={looks[value] ?? FALLBACK_LOOK}
        label={label}
        hideIcon={hideIcon}
        data-testid={testId}
      />
    );
  },
);

StatusBadge.displayName = 'StatusBadge';

export { PriorityFlag } from './PriorityFlag';
export { StatusLabel } from './StatusLabel';
export type { PriorityFlagProps } from './PriorityFlag';
export type { StatusBadgeProps } from './types';
