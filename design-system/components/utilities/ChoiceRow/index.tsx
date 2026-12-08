import React from 'react';
import type { CSSProperties, ReactNode } from 'react';
import styled from 'styled-components';

/** Sizes for Checkbox, Radio and Toggle. `md` is the standard. */
export type ChoiceSize = 'sm' | 'md' | 'lg';
export const CHOICE_SIZES: ChoiceSize[] = ['sm', 'md', 'lg'];

/** Label left or right of the control. @default 'right' */
export type ChoiceLabelPosition = 'left' | 'right';

/** Text and spacing per size; the control's own box lives in each component. */
export const CHOICE_TEXT: Record<
  ChoiceSize,
  { fontSize: string; lineHeight: string; gap: string }
> = {
  sm: {
    fontSize: 'var(--text-font-size-xs)',
    lineHeight: 'var(--text-line-height-xs)',
    gap: 'var(--space-xs)',
  }, // 12/16
  md: {
    fontSize: 'var(--text-font-size-sm)',
    lineHeight: 'var(--text-line-height-sm)',
    gap: 'var(--space-xs)',
  }, // 14/20
  lg: {
    fontSize: 'var(--text-font-size-md)',
    lineHeight: 'var(--text-line-height-md)',
    gap: 'var(--space-sm)',
  }, // 16/24
};

/**
 * Layout shared by Checkbox, Radio and Toggle: the control and a label
 * (regular, clickable) with an optional description (subtle, one step
 * smaller) under it. The label goes right of the control or left of it.
 * The control sits in a box as tall as the first text line, so it stays on
 * that line when the label wraps.
 */
const Row = styled.div<{
  $size: ChoiceSize;
  $left: boolean;
  $disabled?: boolean;
}>`
  display: inline-flex;
  flex-direction: ${({ $left }: { $left: boolean }) =>
    $left ? 'row-reverse' : 'row'};
  justify-content: ${({ $left }: { $left: boolean }) =>
    $left ? 'flex-end' : 'flex-start'};
  align-items: flex-start;
  gap: ${({ $size }: { $size: ChoiceSize }) => CHOICE_TEXT[$size].gap};
  min-width: 0;
  color: var(--color-text-default);
  cursor: ${({ $disabled }: { $disabled?: boolean }) =>
    $disabled ? 'not-allowed' : 'default'};
`;

const ControlSlot = styled.span<{ $size: ChoiceSize }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  height: ${({ $size }: { $size: ChoiceSize }) =>
    CHOICE_TEXT[$size].lineHeight};
`;

const TextColumn = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const LabelText = styled.label<{ $size: ChoiceSize; $disabled?: boolean }>`
  margin: 0;
  font-weight: var(--font-weight-regular);
  font-size: ${({ $size }: { $size: ChoiceSize }) =>
    CHOICE_TEXT[$size].fontSize};
  line-height: ${({ $size }: { $size: ChoiceSize }) =>
    CHOICE_TEXT[$size].lineHeight};
  color: ${({ $disabled }: { $disabled?: boolean }) =>
    $disabled ? 'var(--color-text-soft)' : 'var(--color-text-default)'};
  cursor: ${({ $disabled }: { $disabled?: boolean }) =>
    $disabled ? 'not-allowed' : 'pointer'};
  overflow-wrap: anywhere;
  transition: color var(--motion-duration-fast) var(--motion-ease-standard);
`;

const DESCRIPTION_SIZE: Record<ChoiceSize, ChoiceSize> = {
  sm: 'sm',
  md: 'sm',
  lg: 'md',
};
const Description = styled.span<{ $size: ChoiceSize }>`
  font-size: ${({ $size }: { $size: ChoiceSize }) =>
    $size === 'lg' ? 'var(--text-font-size-sm)' : 'var(--text-font-size-xs)'};
  line-height: ${({ $size }: { $size: ChoiceSize }) =>
    $size === 'lg'
      ? 'var(--text-line-height-sm)'
      : 'var(--text-line-height-xs)'};
  color: var(--color-text-subtle);
`;

/**
 * Selected colors for every choice control: Checkbox, Radio, Toggle and the
 * choice marks in menus and lists. A chosen value is accent blue with a white
 * mark; hover goes one step darker.
 */
export const CHOICE_COLORS = {
  offBg: 'var(--color-surface-neutral-contrast-light)',
  offBorder: 'var(--color-border-neutral-rest)',
  offBorderHover: 'var(--color-border-neutral-hover)',
  onBg: 'var(--color-surface-accent-strong-rest)',
  onBgHover: 'var(--color-surface-accent-strong-hover)',
  onMark: 'var(--color-text-keep-white)',
  disabledBg: 'var(--color-surface-neutral-soft-rest)',
  disabledBorder: 'var(--color-border-neutral-rest)',
  disabledMark: 'var(--color-icon-soft)',
  invalidBorder: 'var(--color-surface-error-strong-rest)',
};

/** Focus ring and transitions every choice control shares. */
export const controlBase = `
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font: inherit;
  transition:
    background-color var(--motion-duration-fast) var(--motion-ease-standard),
    border-color var(--motion-duration-fast) var(--motion-ease-standard),
    box-shadow var(--motion-duration-fast) var(--motion-ease-standard);

  &:focus-visible {
    outline: none;
    box-shadow: var(--control-ring-focus);
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

export interface ChoiceRowProps {
  control: ReactNode;
  controlId: string;
  size: ChoiceSize;
  labelPosition?: ChoiceLabelPosition;
  label?: ReactNode;
  description?: ReactNode;
  descriptionId?: string;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
}

export const ChoiceRow = ({
  control,
  controlId,
  size,
  labelPosition = 'right',
  label,
  description,
  descriptionId,
  disabled,
  className,
  style,
  'data-testid': testId,
}: ChoiceRowProps) => (
  <Row
    $size={size}
    $left={labelPosition === 'left'}
    $disabled={disabled}
    className={className}
    style={style}
    data-testid={testId}
  >
    <ControlSlot $size={size}>{control}</ControlSlot>
    {label || description ? (
      <TextColumn>
        {label ? (
          <LabelText htmlFor={controlId} $size={size} $disabled={disabled}>
            {label}
          </LabelText>
        ) : null}
        {description ? (
          <Description id={descriptionId} $size={DESCRIPTION_SIZE[size]}>
            {description}
          </Description>
        ) : null}
      </TextColumn>
    ) : null}
  </Row>
);
