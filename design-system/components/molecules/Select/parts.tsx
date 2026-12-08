import React, { useRef } from 'react';
import { TruncationTooltip } from '../../utilities/TruncationTooltip';
import { IconPlusSmall } from 'design-system/icons/outlined';
import { Button } from '../../atoms/Button';
import { ItemDescription, ItemLabel, OptionsFooter } from './styled';
import type { AddAction } from './types';

/**
 * Option pieces shared by Select and Combobox. Their own file so Select can
 * use Combobox (search past 10 options) without an import cycle.
 */

/** Option label that shows its full text in a tooltip when cut off (DS rule). */
export const OptionLabel = ({ children }: { children: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <TruncationTooltip content={children} textRef={ref} side="right">
      <ItemLabel ref={ref}>{children}</ItemLabel>
    </TruncationTooltip>
  );
};

/** Second line (12px subtle), also with the truncation tooltip. */
export const OptionDescription = ({
  children,
  indent,
}: {
  children: string;
  indent: boolean;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <TruncationTooltip content={children} textRef={ref} side="right">
      <ItemDescription ref={ref} $indent={indent}>
        {children}
      </ItemDescription>
    </TruncationTooltip>
  );
};

/** Fixed "+ Add …" row at the bottom of a Select or Combobox list. */
export const AddActionRow = ({
  action,
  onAdd,
  'data-testid': testId,
}: {
  action: AddAction;
  /** Closes the list, then runs the action. */
  onAdd: () => void;
  'data-testid'?: string;
}) => (
  <OptionsFooter>
    <Button
      variant="ghost"
      intent="base"
      leadingIcon={<IconPlusSmall />}
      onClick={onAdd}
      // Keep focus where it is (the search box) while pressing.
      onMouseDown={(e) => e.preventDefault()}
      data-testid={testId}
    >
      {action.label}
    </Button>
  </OptionsFooter>
);
