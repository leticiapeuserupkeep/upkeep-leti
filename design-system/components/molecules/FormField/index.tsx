import React, { forwardRef } from 'react';
import { Input } from 'design-system/components/atoms/Input';
import { Field } from '../Field';
import type { FormFieldProps } from './types';

/**
 * Labeled text input: a `Field` around a DS `Input`. Matches the Figma Web
 * Kit "text-field" with Label on. Label on top (default) or to the left;
 * helper and error under the input, error replacing the helper.
 *
 * `size` follows the shared control scale (sm 24 · md 32 · lg 40 · xl 48)
 * and scales the label with it. Every other prop goes to the `Input`
 * (name, type, value, onChange, leadingIcon, trailing…).
 *
 * For other controls (Select, TextArea, radio groups) use `Field` directly.
 */
const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  (
    {
      label,
      labelPosition,
      labelWidth,
      labelAccessory,
      hint,
      error,
      required,
      id,
      size = 'md',
      'data-testid': testId,
      ...inputProps
    },
    ref,
  ) => (
    <Field
      label={label}
      labelPosition={labelPosition}
      labelWidth={labelWidth}
      labelAccessory={labelAccessory}
      hint={hint}
      error={error}
      required={required}
      size={size}
      id={id}
      data-testid={testId}
    >
      <Input ref={ref} data-testid={testId} {...inputProps} />
    </Field>
  ),
);

FormField.displayName = 'FormField';
export default FormField;
