import React, { forwardRef, useId } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import styled, { keyframes } from 'styled-components';
import { IconCheckmark2Small } from 'design-system/icons/outlined';
import { IconMinusSmall } from 'design-system/icons/outlined';
import {
  CHOICE_COLORS as C,
  ChoiceRow,
  controlBase,
} from '../../utilities/ChoiceRow';
import type { CheckboxProps, CheckboxSize } from './types';

const BOX: Record<CheckboxSize, string> = {
  sm: '14px',
  md: 'var(--size-xs)',
  lg: 'var(--size-sm)',
}; // 14 · 16 · 20

// Check/dash drawn smaller than the box so it doesn't crowd the edges.
const MARK: Record<CheckboxSize, string> = {
  sm: '9px',
  md: '10px',
  lg: '12px',
};

const markIn = keyframes`
  from { opacity: 0; transform: scale(0.6); }
  to { opacity: 1; transform: scale(1); }
`;

const Box = styled.button<{ $size: CheckboxSize; $invalid: boolean }>`
  ${controlBase}
  width: ${({ $size }: { $size: CheckboxSize }) => BOX[$size]};
  height: ${({ $size }: { $size: CheckboxSize }) => BOX[$size]};
  --checkbox-mark: ${({ $size }: { $size: CheckboxSize }) => MARK[$size]};
  border-radius: var(--radius-2xs);
  border: 1px solid
    ${({ $invalid }: { $invalid: boolean }) =>
      $invalid ? C.invalidBorder : C.offBorder};
  background-color: ${C.offBg};
  color: ${C.onMark};

  &:hover:not(:disabled) {
    border-color: ${({ $invalid }: { $invalid: boolean }) =>
      $invalid ? C.invalidBorder : C.offBorderHover};
  }

  /* Checked and indeterminate: accent blue. */
  &[data-state='checked'],
  &[data-state='indeterminate'] {
    background-color: ${C.onBg};
    border-color: ${C.onBg};
  }
  &[data-state='checked']:hover:not(:disabled),
  &[data-state='indeterminate']:hover:not(:disabled) {
    background-color: ${C.onBgHover};
    border-color: ${C.onBgHover};
  }

  /* Check or dash from the box's own state (works uncontrolled too). */
  &[data-state='checked'] [data-mark='dash'],
  &[data-state='indeterminate'] [data-mark='check'] {
    display: none;
  }

  &:disabled {
    background-color: ${C.disabledBg};
    border-color: ${C.disabledBorder};
    color: ${C.disabledMark};
  }
`;

const Indicator = styled(CheckboxPrimitive.Indicator)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  animation: ${markIn} var(--motion-duration-base) var(--motion-ease-out);

  & > svg {
    width: var(--checkbox-mark);
    height: var(--checkbox-mark);
  }
  /* A bolder mark than the icon's 1.5 stroke, so it reads on the blue box. */
  & path {
    stroke-width: 2.25;
  }
`;

/**
 * Checkbox: on/off for one thing, or several picks from a list. Optional
 * label (left or right) and description; `'indeterminate'` for a parent of
 * partly picked items. Sizes sm · md · lg (md standard).
 *
 * Checked is accent blue with a white mark.
 * Keyboard (Space), the hidden native input for forms and ARIA come from the
 * headless Radix Checkbox.
 *
 * @example
 * <Checkbox label="Send me a copy" checked={copy} onCheckedChange={(v) => setCopy(v === true)} />
 */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    {
      checked,
      defaultChecked,
      onCheckedChange,
      label,
      description,
      labelPosition = 'right',
      size = 'md',
      disabled,
      required,
      invalid = false,
      name,
      value,
      id: idProp,
      'aria-label': ariaLabel,
      'aria-describedby': describedByProp,
      'data-testid': testId,
      className,
      style,
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? autoId;
    const descriptionId = description ? `${id}-description` : undefined;
    const describedBy =
      [describedByProp, descriptionId].filter(Boolean).join(' ') || undefined;

    return (
      <ChoiceRow
        controlId={id}
        size={size}
        labelPosition={labelPosition}
        label={label}
        description={description}
        descriptionId={descriptionId}
        disabled={disabled}
        className={className}
        style={style}
        data-testid={testId ? `${testId}-row` : undefined}
        control={
          <CheckboxPrimitive.Root
            asChild
            checked={checked}
            defaultChecked={defaultChecked}
            onCheckedChange={onCheckedChange}
            disabled={disabled}
            required={required}
            name={name}
            value={value}
          >
            <Box
              ref={ref}
              id={id}
              type="button"
              $size={size}
              $invalid={invalid}
              aria-label={ariaLabel}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              data-testid={testId}
            >
              <Indicator>
                <IconCheckmark2Small aria-hidden data-mark="check" />
                <IconMinusSmall aria-hidden data-mark="dash" />
              </Indicator>
            </Box>
          </CheckboxPrimitive.Root>
        }
      />
    );
  },
);
Checkbox.displayName = 'Checkbox';

export type { CheckboxProps, CheckboxSize, CheckedState } from './types';
export default Checkbox;
