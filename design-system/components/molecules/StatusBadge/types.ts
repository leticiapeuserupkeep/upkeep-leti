import type { HTMLAttributes } from 'react';

export type WorkOrderStatus =
  | 'requested'
  | 'open'
  | 'inProgress'
  | 'onHold'
  | 'complete';
export type RequestStatus = 'requested' | 'approved' | 'declined';
export type Priority = 'none' | 'low' | 'medium' | 'high';

interface StatusBadgeBase
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Translated text to show. The screen owns translation. */
  label: string;
  /** Hide the status icon (e.g. in very dense tables). @default false */
  hideIcon?: boolean;
}

export interface WorkOrderStatusBadgeProps extends StatusBadgeBase {
  kind: 'workOrder';
  /** Standard status key. Custom statuses fall back to neutral. */
  value: WorkOrderStatus | (string & {});
}

export interface PriorityBadgeProps extends StatusBadgeBase {
  kind: 'priority';
  value: Priority | Uppercase<Priority> | (string & {});
}

export interface RequestStatusBadgeProps extends StatusBadgeBase {
  kind: 'request';
  value: RequestStatus | (string & {});
}

export type StatusBadgeProps =
  | WorkOrderStatusBadgeProps
  | RequestStatusBadgeProps
  | PriorityBadgeProps;
