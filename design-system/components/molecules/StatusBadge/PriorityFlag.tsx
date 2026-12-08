import React, { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { IconFlag1 } from 'design-system/icons/filled';
import { StatusLabel } from './StatusLabel';
import { PRIORITY_FLAG_COLOR } from './constants';
import type { Priority } from './types';

export interface PriorityFlagProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  value: Priority | Uppercase<Priority> | (string & {});
  /** Translated text. The screen owns translation. */
  label: string;
}

/**
 * Priority is always a 20px flag in the priority color plus its label, never
 * a Badge: none gray, low blue, medium orange, high red. It is a StatusLabel
 * (same icon size, gap, text size and vertical centering as statuses). The
 * label truncates with its full text in a tooltip.
 *
 * @example
 * <PriorityFlag value="HIGH" label={t('high')} />
 */
export const PriorityFlag = forwardRef<HTMLSpanElement, PriorityFlagProps>(
  ({ value, label, ...rest }, ref) => {
    const key = String(value).toLowerCase() as Priority;
    const color = PRIORITY_FLAG_COLOR[key] ?? PRIORITY_FLAG_COLOR.none;
    return (
      <StatusLabel
        ref={ref}
        look={{ icon: <IconFlag1 />, color }}
        label={label}
        iconTestId="priority-flag-icon"
        data-priority={key}
        {...rest}
      />
    );
  },
);
PriorityFlag.displayName = 'PriorityFlag';
