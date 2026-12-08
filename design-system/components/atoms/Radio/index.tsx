import React, { createContext, forwardRef, useContext, useId } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { RadioGroup as RadioPrimitive } from 'radix-ui';
import styled, { keyframes } from 'styled-components';
import { useFieldContext } from '../../utilities/FieldShell';
import {
  CHOICE_COLORS as C,
  ChoiceRow,
  controlBase,
} from '../../utilities/ChoiceRow';
import type { ChoiceLabelPosition } from '../../utilities/ChoiceRow';
import type { RadioGroupItemProps, RadioGroupProps, RadioSize } from './types';

const CIRCLE: Record<RadioSize, string> = {
  sm: '14px',
  md: 'var(--size-xs)',
  lg: 'var(--size-sm)',
}; // 14 · 16 · 20
const DOT: Record<RadioSize, string> = { sm: '6px', md: '6px', lg: '8px' };

const dotIn = keyframes`
  from { transform: scale(0); }
  to { transform: scale(1); }
`;

const Circle = styled.button<{ $size: RadioSize; $invalid: boolean }>`
  ${controlBase}
  width: ${({ $size }: { $size: RadioSize }) => CIRCLE[$size]};
  height: ${({ $size }: { $size: RadioSize }) => CIRCLE[$size]};
  border-radius: 9999px;
  border: 1px solid
    ${({ $invalid }: { $invalid: boolean }) =>
      $invalid ? C.invalidBorder : C.offBorder};
  background-color: ${C.offBg};

  &:hover:not(:disabled) {
    border-color: ${({ $invalid }: { $invalid: boolean }) =>
      $invalid ? C.invalidBorder : C.offBorderHover};
  }

  /* Chosen: accent blue. */
  &[data-state='checked'] {
    background-color: ${C.onBg};
    border-color: ${C.onBg};
  }
  &[data-state='checked']:hover:not(:disabled) {
    background-color: ${C.onBgHover};
    border-color: ${C.onBgHover};
  }

  &:disabled {
    background-color: ${C.disabledBg};
    border-color: ${C.disabledBorder};
  }
`;

const Dot = styled(RadioPrimitive.Indicator)<{ $size: RadioSize }>`
  display: block;
  width: ${({ $size }: { $size: RadioSize }) => DOT[$size]};
  height: ${({ $size }: { $size: RadioSize }) => DOT[$size]};
  border-radius: 9999px;
  background-color: ${C.onMark};
  animation: ${dotIn} var(--motion-duration-base) var(--motion-ease-out);

  [data-disabled] > & {
    background-color: ${C.disabledMark};
  }
`;

const Group = styled.div<{ $horizontal: boolean }>`
  display: flex;
  flex-direction: ${({ $horizontal }: { $horizontal: boolean }) =>
    $horizontal ? 'row' : 'column'};
  flex-wrap: wrap;
  gap: ${({ $horizontal }: { $horizontal: boolean }) =>
    $horizontal ? 'var(--space-xs) var(--space-md)' : 'var(--space-xs)'};
`;

interface GroupContextValue {
  size: RadioSize;
  labelPosition: ChoiceLabelPosition;
  invalid: boolean;
  disabled?: boolean;
  testId?: string;
}
const GroupContext = createContext<GroupContextValue>({
  size: 'md',
  labelPosition: 'right',
  invalid: false,
});

/** One choice. Use inside `RadioGroup` when the options need a custom layout. */
export const RadioGroupItem = forwardRef<
  HTMLButtonElement,
  RadioGroupItemProps
>(
  (
    {
      value,
      label,
      description,
      disabled: itemDisabled,
      id: idProp,
      'aria-label': ariaLabel,
      'data-testid': testIdProp,
    },
    ref,
  ) => {
    const group = useContext(GroupContext);
    const autoId = useId();
    const id = idProp ?? autoId;
    const disabled = itemDisabled || group.disabled;
    const descriptionId = description ? `${id}-description` : undefined;
    const testId =
      testIdProp ??
      (group.testId ? `${group.testId}-option-${value}` : undefined);
    return (
      <ChoiceRow
        controlId={id}
        size={group.size}
        labelPosition={group.labelPosition}
        label={label}
        description={description}
        descriptionId={descriptionId}
        disabled={disabled}
        control={
          <RadioPrimitive.Item asChild value={value} disabled={itemDisabled}>
            <Circle
              ref={ref}
              id={id}
              type="button"
              $size={group.size}
              $invalid={group.invalid}
              aria-label={ariaLabel}
              aria-describedby={descriptionId}
              data-testid={testId}
            >
              <Dot $size={group.size} />
            </Circle>
          </RadioPrimitive.Item>
        }
      />
    );
  },
);
RadioGroupItem.displayName = 'RadioGroupItem';

/**
 * Pick exactly one of a few visible choices (2–6; more, use Select).
 * Pass `options`, or `RadioGroupItem` children. Vertical by default.
 * Sizes sm · md · lg (md standard); labels right or left of the circle.
 *
 * The chosen circle is accent blue. Arrow keys move and choose; the group is one Tab stop.
 * Inside a `Field`, the Field label names the group and its error turns it red.
 *
 * @example
 * <Field label="Priority">
 *   <RadioGroup options={[{ value: 'low', label: 'Low' }, { value: 'high', label: 'High' }]} value={p} onValueChange={setP} />
 * </Field>
 */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      options,
      children,
      value,
      defaultValue,
      onValueChange,
      orientation = 'vertical',
      size = 'md',
      labelPosition = 'right',
      disabled,
      required: requiredProp,
      invalid: invalidProp,
      name,
      'aria-label': ariaLabel,
      'aria-labelledby': labelledByProp,
      'aria-describedby': describedByProp,
      'data-testid': testId,
      className,
      style,
    },
    ref,
  ) => {
    const field = useFieldContext();
    const invalid = invalidProp ?? field?.invalid ?? false;
    const required = requiredProp ?? field?.required ?? false;
    const labelledBy = labelledByProp ?? field?.labelId;
    const describedBy = describedByProp ?? field?.describedBy;

    return (
      <GroupContext.Provider
        value={{ size, labelPosition, invalid, disabled, testId }}
      >
        <RadioPrimitive.Root
          asChild
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
          orientation={orientation}
          disabled={disabled}
          required={required}
          name={name}
        >
          <Group
            ref={ref}
            id={field?.id}
            $horizontal={orientation === 'horizontal'}
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            data-testid={testId}
            className={className}
            style={style}
          >
            {options
              ? options.map((o) => (
                  <RadioGroupItem
                    key={o.value}
                    value={o.value}
                    label={o.label}
                    description={o.description}
                    disabled={o.disabled}
                  />
                ))
              : children}
          </Group>
        </RadioPrimitive.Root>
      </GroupContext.Provider>
    );
  },
);
RadioGroup.displayName = 'RadioGroup';

export type {
  RadioGroupProps,
  RadioGroupItemProps,
  RadioOption,
  RadioSize,
} from './types';
export default RadioGroup;
