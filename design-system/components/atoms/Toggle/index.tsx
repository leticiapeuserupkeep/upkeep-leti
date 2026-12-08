import React, { forwardRef, useId } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Switch as SwitchPrimitive } from 'radix-ui';
import styled from 'styled-components';
import {
  CHOICE_COLORS as C,
  ChoiceRow,
  controlBase,
} from '../../utilities/ChoiceRow';
import type { ChoiceSize } from '../../utilities/ChoiceRow';
import { TOGGLE_SIZE_ALIAS, TOGGLE_TRACK } from './constants';
import type { ToggleProps } from './types';

const Track = styled.button<{ $size: ChoiceSize }>`
  ${controlBase}
  position: relative;
  justify-content: flex-start;
  width: ${({ $size }: { $size: ChoiceSize }) => TOGGLE_TRACK[$size].width}px;
  height: ${({ $size }: { $size: ChoiceSize }) => TOGGLE_TRACK[$size].height}px;
  border-radius: 9999px;
  border: 1px solid ${C.offBorder};
  background-color: var(--color-surface-neutral-contrast-medium);

  &:hover:not(:disabled) {
    background-color: var(--color-surface-neutral-strong-rest);
    border-color: var(--color-surface-neutral-strong-rest);
  }

  /* On: accent blue. */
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
    border-color: var(--color-border-neutral-base);
  }
`;

/** Slides across with the standard ease; never animates `left`. */
const Thumb = styled(SwitchPrimitive.Thumb)<{ $size: ChoiceSize }>`
  display: block;
  width: ${({ $size }: { $size: ChoiceSize }) =>
    TOGGLE_TRACK[$size].height - 2}px;
  height: ${({ $size }: { $size: ChoiceSize }) =>
    TOGGLE_TRACK[$size].height - 2}px;
  border-radius: 9999px;
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-2);
  transform: translateX(0);
  transition: transform var(--motion-duration-base) var(--motion-ease-standard);

  &[data-state='checked'] {
    transform: translateX(
      ${({ $size }: { $size: ChoiceSize }) =>
        TOGGLE_TRACK[$size].width - TOGGLE_TRACK[$size].height}px
    );
  }

  [data-disabled] > & {
    background-color: var(--color-surface-neutral-strong-rest);
    box-shadow: none;
  }
`;

/**
 * On/off switch that applies right away (a setting), unlike a Checkbox,
 * which is submitted with a form. Optional label (settings lists put it on
 * the left) and description. Sizes sm · md · lg (md standard).
 *
 * On is accent blue. The thumb
 * slides with the base motion. Keyboard (Space/Enter), role="switch" and
 * the hidden native input come from the headless Radix Switch.
 *
 * @example
 * <Toggle label="Email me when a request comes in" labelPosition="left" checked={on} onCheckedChange={setOn} />
 */
export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  (
    {
      checked,
      defaultChecked,
      onCheckedChange,
      label,
      description,
      labelPosition = 'right',
      size: sizeProp = 'md',
      disabled,
      required,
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
    const size = TOGGLE_SIZE_ALIAS[sizeProp] ?? 'md';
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
          <SwitchPrimitive.Root
            asChild
            checked={checked}
            defaultChecked={defaultChecked}
            onCheckedChange={onCheckedChange}
            disabled={disabled}
            required={required}
            name={name}
            value={value}
          >
            <Track
              ref={ref}
              id={id}
              type="button"
              $size={size}
              aria-label={ariaLabel}
              aria-describedby={describedBy}
              data-testid={testId}
            >
              <Thumb $size={size} />
            </Track>
          </SwitchPrimitive.Root>
        }
      />
    );
  },
);

Toggle.displayName = 'Toggle';

/** Same component; `Switch` is the name most libraries use. */
export const Switch = Toggle;

export type { ToggleProps, ToggleSize } from './types';
export default Toggle;
