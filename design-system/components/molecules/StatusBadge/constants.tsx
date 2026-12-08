import React from 'react';
import { IconCircleDashed } from 'design-system/icons/outlined';
import { IconArrowRightCircle } from 'design-system/icons/filled';
import { IconPauseCircle } from './IconPauseCircle';
import { IconCircleCheck } from 'design-system/icons/filled';
import { IconCircleX } from 'design-system/icons/filled';
import type { Priority, RequestStatus, WorkOrderStatus } from './types';

/*
 * Statuses and priorities look the same on every screen (DES-587): an icon in
 * the status color plus the label, never a Badge. They follow the Work Orders
 * Work order detail status menu: open = dashed circle (outlined, slate),
 * inProgress = arrow circle (blue), onHold = pause circle (orange), complete =
 * check circle (green). Do not create
 * new icons or colors for these statuses.
 */
export interface StatusLook {
  icon: React.ReactNode;
  /** Icon color token. */
  color: string;
}

export const WORK_ORDER_STATUS_LOOK: Record<WorkOrderStatus, StatusLook> = {
  requested: {
    icon: <IconCircleDashed />,
    color: 'var(--color-icon-subtle)',
  },
  open: {
    icon: <IconCircleDashed />,
    color: 'var(--color-icon-subtle)',
  },
  inProgress: {
    icon: <IconArrowRightCircle />,
    color: 'var(--color-icon-in-progress)',
  },
  onHold: {
    icon: <IconPauseCircle />,
    color: 'var(--color-surface-on-hold-strong-rest)',
  },
  complete: {
    icon: <IconCircleCheck />,
    color: 'var(--color-surface-success-strong-rest)',
  },
};

export const REQUEST_STATUS_LOOK: Record<RequestStatus, StatusLook> = {
  requested: {
    icon: <IconCircleDashed />,
    color: 'var(--color-icon-subtle)',
  },
  approved: {
    icon: <IconCircleCheck />,
    color: 'var(--color-surface-success-strong-rest)',
  },
  declined: {
    icon: <IconCircleX />,
    color: 'var(--color-surface-error-strong-rest)',
  },
};

/** Custom statuses and unknown values. */
export const FALLBACK_LOOK: StatusLook = {
  icon: <IconCircleDashed />,
  color: 'var(--color-icon-subtle)',
};

/** Status and priority icons are always 20px. */
export const STATUS_ICON_SIZE = 20;

/** Flag color per priority (the strong surface colors, bright enough to read as flags): none gray, low blue, medium yellow, high red. */
export const PRIORITY_FLAG_COLOR: Record<Priority, string> = {
  none: 'var(--color-icon-muted)',
  low: 'var(--color-surface-accent-strong-rest)',
  medium: 'var(--color-surface-warning-strong-rest)',
  high: 'var(--color-surface-error-strong-rest)',
};

/** Priority flags are always 20px. */
export const PRIORITY_FLAG_SIZE = 20;
