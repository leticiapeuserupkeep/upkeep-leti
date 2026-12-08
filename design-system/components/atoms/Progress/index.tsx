import React, { forwardRef, useId } from 'react';
import { Text } from '../Text';
import { clampProgress } from './constants';
import { Header, Indicator, Track, Wrapper } from './styled';
import type { ProgressProps } from './types';

/**
 * How far a task has got: a bar that fills from 0 to 100, or slides on its
 * own when the amount is not known (leave `value` out). Optional `label` and
 * percentage above the bar. For a short wait with no bar use Spinner; for
 * content that is loading use Skeleton.
 *
 * Give it a `label` or an `aria-label`: a progress bar with no name is not
 * announced usefully.
 *
 * @example
 * <Progress label="Uploading photos" value={60} showValue />
 * <Progress aria-label="Importing" />
 */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value,
      size = 'md',
      label,
      showValue = false,
      'data-testid': testId,
      ...rest
    },
    ref,
  ) => {
    const labelId = useId();
    const determinate = typeof value === 'number' && !Number.isNaN(value);
    const current = determinate ? clampProgress(value) : null;
    return (
      <Wrapper data-testid={testId ? `${testId}-wrapper` : undefined}>
        {label || (showValue && determinate) ? (
          <Header>
            {label ? (
              <Text variant="bodySm" id={labelId} as="span">
                {label}
              </Text>
            ) : (
              <span />
            )}
            {showValue && determinate ? (
              <Text
                variant="bodySm"
                color="subtle"
                as="span"
                data-testid={testId ? `${testId}-value` : undefined}
              >
                {Math.round(current as number)}%
              </Text>
            ) : null}
          </Header>
        ) : null}
        <Track
          ref={ref}
          $size={size}
          value={current}
          max={100}
          aria-labelledby={label ? labelId : undefined}
          data-testid={testId}
          {...rest}
        >
          <Indicator
            style={
              determinate
                ? { transform: `translateX(-${100 - (current as number)}%)` }
                : undefined
            }
          />
        </Track>
      </Wrapper>
    );
  },
);
Progress.displayName = 'Progress';

export type { ProgressProps, ProgressSize } from './types';
export default Progress;
