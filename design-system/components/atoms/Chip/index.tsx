import React, { forwardRef } from 'react';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { Icon, Label, LabelButton, Remove, Root } from './styled';
import { CHIP_ICON } from './constants';
import type { ChipProps } from './types';

/**
 * Chip: a compact pill for a value the user picked, tagged or can toggle
 * (a tag on a record, an assigned person, a chosen option).
 *
 * - Light gray pill, no border: a label with an optional icon, dot or avatar
 *   on the left (`leadingIcon`) and an optional icon on the right
 *   (`trailingIcon`). Icons draw from 10px (xs) to 20px (xl).
 * - `onClick`: the whole chip toggles; `selected` turns it soft blue. It is a
 *   button with `aria-pressed`.
 * - `onRemove` + `removeLabel`: adds a × button after the label.
 * - `size`: the Badge scale: xs 20 · sm 24 · md 32 (default) · lg 40 · xl 48.
 *   Long labels truncate.
 *
 * Not for status or counts (use Badge) and not for list filters (use
 * FilterChip, which opens a menu).
 *
 * @example
 * <Chip onRemove={() => untag('plumbing')} removeLabel="Remove Plumbing">
 *   Plumbing
 * </Chip>
 */
export const Chip = forwardRef<HTMLSpanElement, ChipProps>(
  (
    {
      children,
      selected = false,
      onClick,
      onRemove,
      removeLabel,
      leadingIcon,
      trailingIcon,
      disabled = false,
      size = 'md',
      ...props
    },
    ref,
  ) => {
    const content = (
      <>
        {leadingIcon ? <Icon aria-hidden="true">{leadingIcon}</Icon> : null}
        <Label>{children}</Label>
        {trailingIcon && !onRemove ? (
          <Icon aria-hidden="true">{trailingIcon}</Icon>
        ) : null}
      </>
    );
    return (
      <Root
        ref={ref}
        $size={size}
        $selected={selected}
        $interactive={Boolean(onClick)}
        $disabled={disabled}
        {...props}
      >
        {onClick ? (
          <LabelButton
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={onClick}
          >
            {content}
          </LabelButton>
        ) : (
          content
        )}
        {onRemove ? (
          <Remove
            type="button"
            $size={size}
            aria-label={removeLabel}
            disabled={disabled}
            onClick={onRemove}
          >
            <IconCrossSmall
              aria-hidden
              style={{ width: CHIP_ICON[size], height: CHIP_ICON[size] }}
            />
          </Remove>
        ) : null}
      </Root>
    );
  },
);
Chip.displayName = 'Chip';

export { CHIP_SIZES, CHIP_SIZE_CONFIG } from './constants';
export type { ChipProps, ChipSize } from './types';
export default Chip;
