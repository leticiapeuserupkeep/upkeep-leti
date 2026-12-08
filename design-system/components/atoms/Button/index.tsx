import React, { forwardRef, useRef } from 'react';
import { TruncationTooltip } from '../../utilities/TruncationTooltip';
import { Tooltip } from '../Tooltip';
import { getVariantStyle, resolveVariant } from './constants';
import { ButtonLabel, IconWrapper, StyledButtonBase } from './styled';
import { Spinner } from '../Spinner';
import { Badge } from '../Badge';
import type { ButtonProps, IconButtonProps } from './types';

const BADGE_TONE = {
  neutral: { variant: 'soft', intent: 'neutral' },
  accent: { variant: 'soft', intent: 'base' },
  dark: { variant: 'solid', intent: 'neutral' },
} as const;

/**
 * Design-system Button with variant, size, loading and icon slots.
 * Matches the Figma Web Kit "button-base" (Style × Size × State).
 *
 * Sizes follow the shared control scale (xs 20 · sm 24 · md 32 · lg 40 ·
 * xl 48).
 *
 * @example
 * <Button>Save</Button>                                  // solid + base
 * <Button variant="soft">Cancel</Button>                // soft + neutral
 * <Button variant="outline" intent="danger">Delete</Button>
 * <Button variant="ghost" size="sm" leadingIcon={<PlusIcon />}>Add item</Button>
 * <Button loading>Saving</Button>
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant: variantProp = 'solid',
      intent: intentProp,
      size: sizeProp = 'md',
      loading = false,
      leadingIcon,
      trailingIcon,
      badge,
      badgeTone = 'neutral',
      children,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const size = sizeProp;
    const [variant, intent] = resolveVariant(variantProp, intentProp);
    // While loading the button keeps its variant colors (no disabled grey) but
    // ignores clicks and form submits.
    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
      if (loading) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };
    const labelRef = useRef<HTMLSpanElement>(null);
    const lead = loading ? <Spinner size="fill" /> : leadingIcon;
    return (
      // DS rule: truncated text shows its full text in a tooltip.
      <TruncationTooltip content={children} textRef={labelRef}>
        <StyledButtonBase
          ref={ref}
          $palette={getVariantStyle(variant, intent)}
          $size={size}
          type="button"
          aria-busy={loading || undefined}
          aria-disabled={loading || undefined}
          data-loading={loading || undefined}
          {...rest}
          onClick={handleClick}
        >
          {lead && (
            <IconWrapper $size={size} aria-hidden>
              {lead}
            </IconWrapper>
          )}
          <ButtonLabel ref={labelRef}>{children}</ButtonLabel>
          {badge !== undefined && badge !== null && badge !== false && (
            <Badge
              variant={BADGE_TONE[badgeTone].variant}
              intent={BADGE_TONE[badgeTone].intent}
              size="xs"
              data-testid="button-badge"
            >
              {badge}
            </Badge>
          )}
          {trailingIcon && (
            <IconWrapper $size={size} aria-hidden>
              {trailingIcon}
            </IconWrapper>
          )}
        </StyledButtonBase>
      </TruncationTooltip>
    );
  },
);

Button.displayName = 'Button';

/**
 * Icon-only button for compact actions. Requires `aria-label` for
 * screen-reader accessibility since there is no visible text.
 *
 * @example
 * <IconButton icon={<TrashIcon />} aria-label="Delete item" variant="outline" intent="danger" />
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant: variantProp = 'solid',
      intent: intentProp,
      size: sizeProp = 'md',
      icon,
      tooltip,
      tooltipSide = 'top',
      ...rest
    },
    ref,
  ) => {
    const size = sizeProp;
    const [variant, intent] = resolveVariant(variantProp, intentProp);
    const tip = tooltip === undefined ? rest['aria-label'] : tooltip;
    const button = (
      <StyledButtonBase
        ref={ref}
        $palette={getVariantStyle(variant, intent)}
        $size={size}
        $iconOnly
        type="button"
        {...rest}
      >
        <IconWrapper $size={size}>{icon}</IconWrapper>
      </StyledButtonBase>
    );
    // Disabled buttons get no pointer events, so no tooltip either.
    if (tip === false || rest.disabled) return button;
    return (
      <Tooltip content={tip} side={tooltipSide}>
        {button}
      </Tooltip>
    );
  },
);

IconButton.displayName = 'IconButton';
