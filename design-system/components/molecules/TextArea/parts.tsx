import React from 'react';
import { IconSparkle } from 'design-system/icons/outlined';
import { Button } from '../../atoms/Button';
import { Counter, TextBoxFooter } from './styled';
import type { TextBoxExtrasProps } from './types';

/** Counter and "Write with AI", bottom right inside the box. */
export const TextBoxExtras = ({
  count,
  showCount,
  maxLength,
  onWriteWithAI,
  aiLabel = 'Write with AI',
  aiLoading,
  disabled,
  counterId,
  testId,
}: TextBoxExtrasProps & {
  count: number;
  disabled?: boolean;
  counterId: string;
  testId?: string;
}) => {
  if (!showCount && !onWriteWithAI) return null;
  return (
    <TextBoxFooter>
      {showCount ? (
        <Counter
          id={counterId}
          $atLimit={maxLength !== undefined && count >= maxLength}
          data-testid={testId ? `${testId}-count` : undefined}
        >
          {maxLength !== undefined ? `${count} / ${maxLength}` : count}
        </Counter>
      ) : null}
      {onWriteWithAI ? (
        <Button
          // An action: blue (DS rule 12).
          variant="ghost"
          intent="base"
          size="sm"
          leadingIcon={<IconSparkle />}
          onClick={onWriteWithAI}
          loading={aiLoading}
          disabled={disabled}
          data-testid={testId ? `${testId}-ai` : undefined}
        >
          {aiLabel}
        </Button>
      ) : null}
    </TextBoxFooter>
  );
};
