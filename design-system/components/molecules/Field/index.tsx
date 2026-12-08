import React, { useId, useMemo } from 'react';
import { Text } from '../../atoms/Text';
import { FieldContext } from '../../utilities/FieldShell';
import { ControlColumn, FieldMessage, FieldRoot, LabelRow } from './styled';
import type { FieldProps } from './types';

/** Label text style per field size: regular weight, scales with the field. */
export const LABEL_VARIANT = {
  sm: 'body3', // 12/16
  md: 'body2', // 14/20
  lg: 'body1', // 16/24
  xl: 'body1', // 16/24
} as const;

/**
 * Label, control and message for any form control. DS rules:
 *
 * - **Label** always visible, on top (default) or to the left.
 * - **Required**: red asterisk after the label, plus required/aria-required
 *   on DS controls.
 * - **Helper** (`hint`): under the control, 12px, subtle.
 * - **Error**: under the control in the helper's place, 12px, red. The DS
 *   control turns its border red with a red glow.
 *
 * DS controls inside (Input, SearchField, Select…) read the id, error state,
 * size and description from the Field, so they need no extra props. For
 * other controls, give them `id` and `aria-describedby` yourself.
 *
 * @example
 * <Field label="Priority" hint="Sorts the queue" error={errors.priority}>
 *   <Select … />
 * </Field>
 * <Field label="Asset tag" labelPosition="left" required>
 *   <Input />
 * </Field>
 */
export const Field = ({
  label,
  labelPosition = 'top',
  labelWidth = '160px',
  labelAccessory,
  hint,
  error,
  required = false,
  size = 'md',
  id,
  children,
  'data-testid': testId,
  className,
}: FieldProps) => {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const messageId = `${fieldId}-message`;
  const labelId = `${fieldId}-label`;
  const hasError = Boolean(error);
  const message = hasError ? error : hint;
  const labelVariant = LABEL_VARIANT[size];

  const context = useMemo(
    () => ({
      id: fieldId,
      labelId,
      describedBy: message ? messageId : undefined,
      invalid: hasError,
      required,
      size,
    }),
    [fieldId, labelId, message, messageId, hasError, required, size],
  );

  return (
    <FieldContext.Provider value={context}>
      <FieldRoot
        $position={labelPosition}
        $size={size}
        $labelWidth={labelWidth}
        className={className}
      >
        <LabelRow $position={labelPosition} $size={size}>
          <Text
            variant={labelVariant}
            as="label"
            id={labelId}
            htmlFor={fieldId}
            style={{ cursor: 'pointer' }}
          >
            {label}
            {required ? (
              <Text
                variant={labelVariant}
                color="error"
                as="span"
                aria-hidden="true"
                data-testid={testId ? `${testId}-required` : undefined}
              >
                {' *'}
              </Text>
            ) : null}
          </Text>
          {labelAccessory}
        </LabelRow>
        <ControlColumn>
          {children}
          {message ? (
            <FieldMessage>
              <Text
                variant="body3"
                color={hasError ? 'error' : 'subtle'}
                id={messageId}
                role={hasError ? 'alert' : undefined}
                data-testid={testId ? `${testId}-message` : undefined}
              >
                {message}
              </Text>
            </FieldMessage>
          ) : null}
        </ControlColumn>
      </FieldRoot>
    </FieldContext.Provider>
  );
};

Field.displayName = 'Field';

export { useFieldContext } from '../../utilities/FieldShell';
export default Field;
