import React, { useState } from 'react';
import type { ReactElement, ReactNode, RefObject } from 'react';
import { Tooltip } from '../../atoms/Tooltip';
import { isTextTruncated } from '../../../utils/isTextTruncated';

export interface TruncationTooltipProps {
  /** The full text, shown in the tooltip. */
  content: ReactNode;
  /** The element whose text may be cut off with an ellipsis. */
  textRef: RefObject<HTMLElement | null>;
  /** The trigger: hovering or focusing it opens the tooltip. */
  children: ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
  'data-testid'?: string;
}

/**
 * DS rule: **any text the DS truncates with an ellipsis shows its full text
 * in a tooltip**, and only while it is actually truncated. Components that
 * can truncate (Badge, table cells, menu items, tabs, breadcrumbs …) wrap
 * their label in this. Built on the DS `Tooltip`.
 *
 * The text is measured each time the tooltip would open, so it keeps up with
 * resizes without observers. Screen readers already get the full text: the
 * ellipsis is visual only.
 */
export const TruncationTooltip = ({
  content,
  textRef,
  children,
  side = 'top',
  'data-testid': testId,
}: TruncationTooltipProps) => {
  const [open, setOpen] = useState(false);
  return (
    <Tooltip
      content={content}
      open={open}
      onOpenChange={(next) => setOpen(next && isTextTruncated(textRef.current))}
      side={side}
      data-testid={testId}
    >
      {children}
    </Tooltip>
  );
};

export default TruncationTooltip;
