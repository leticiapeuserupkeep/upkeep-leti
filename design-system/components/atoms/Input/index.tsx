import React, { forwardRef, useCallback, useRef } from 'react';
import type { MouseEvent, Ref } from 'react';
import { TruncationTooltip } from '../../utilities/TruncationTooltip';
import {
  FieldInput,
  FieldLeadingIcon,
  FieldShell,
  FieldTrailing,
  useFieldContext,
} from '../../utilities/FieldShell';
import type { InputProps } from './types';

const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as React.MutableRefObject<T | null>).current = value;
};

/**
 * Single-line text input. Matches the Figma Web Kit "text-field" without its
 * label; for a labeled field with hint and error use `FormField`.
 *
 * Sizes follow the shared control scale (sm 24 · md 32 · lg 40 · xl 48), so
 * an `lg` input lines up with an `lg` Button in the same row.
 *
 * Read-only and disabled inputs that cut their value off show the full
 * value in a tooltip (DS truncation rule). Editable inputs scroll instead.
 *
 * @example
 * <Input placeholder="Search assets" leadingIcon={<IconMagnifyingGlass />} />
 * <Input size="lg" invalid aria-describedby="email-error" />
 * <Input trailing={<IconButton size="sm" variant="ghost" intent="neutral" icon={<IconCrossSmall />} aria-label="Clear" />} />
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      size: sizeProp,
      leadingIcon,
      trailing,
      invalid: invalidProp,
      disabled,
      readOnly,
      className,
      style,
      id: idProp,
      required: requiredProp,
      'aria-describedby': describedByProp,
      ...inputProps
    },
    forwardedRef,
  ) => {
    // Inside a Field, take its id, error, size and description; props win.
    const field = useFieldContext();
    const size = sizeProp ?? field?.size ?? 'md';
    const invalid = invalidProp ?? field?.invalid ?? false;
    const required = requiredProp ?? (field?.required || undefined);
    const id = idProp ?? field?.id;
    const describedBy = describedByProp ?? field?.describedBy;

    const inputRef = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        assignRef(forwardedRef, node);
      },
      [forwardedRef],
    );

    // Clicking the padding or the icon focuses the input, like a native one.
    const handleRootMouseDown = (event: MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (disabled || target === inputRef.current) return;
      if (target.closest('[data-input-trailing]')) return;
      event.preventDefault();
      inputRef.current?.focus();
    };

    const box = (
      <FieldShell
        $size={size}
        $hasTrailing={Boolean(trailing)}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        data-readonly={readOnly || undefined}
        className={className}
        style={style}
        onMouseDown={handleRootMouseDown}
      >
        {leadingIcon && (
          <FieldLeadingIcon $size={size} aria-hidden>
            {leadingIcon}
          </FieldLeadingIcon>
        )}
        <FieldInput
          ref={setRefs}
          id={id}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          {...inputProps}
          aria-required={inputProps['aria-required'] ?? required}
          aria-describedby={describedBy}
          aria-invalid={invalid || inputProps['aria-invalid'] || undefined}
        />
        {trailing && (
          <FieldTrailing data-input-trailing>{trailing}</FieldTrailing>
        )}
      </FieldShell>
    );

    if (!disabled && !readOnly) return box;

    const value = inputProps.value ?? inputProps.defaultValue;
    return (
      <TruncationTooltip
        content={value == null ? '' : String(value)}
        textRef={inputRef}
      >
        {box}
      </TruncationTooltip>
    );
  },
);

Input.displayName = 'Input';

export default Input;
