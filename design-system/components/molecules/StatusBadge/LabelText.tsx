import React, { useRef } from 'react';
import { TruncationTooltip } from '../../utilities/TruncationTooltip';

/** Text that ends in an ellipsis and shows its full text in a tooltip. */
export const LabelText = ({ children }: { children: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <TruncationTooltip content={children} textRef={ref}>
      <span
        ref={ref}
        style={{
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {children}
      </span>
    </TruncationTooltip>
  );
};
