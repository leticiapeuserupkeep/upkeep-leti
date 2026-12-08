import React, { forwardRef, useState } from 'react';
import {
  IconEyeClosed,
  IconEyeOpen,
} from 'design-system/icons/outlined';
import { IconButton } from 'design-system/components/atoms/Button';
import { TRAILING_BUTTON_SIZE } from 'design-system/components/atoms/Input/constants';
import FormField from '../FormField';
import type { PasswordFieldProps } from './types';
import { PasswordFieldRoot } from './styled';
import './hideNativeReveal.css';

/**
 * Password input with an accessible show/hide toggle. A `FormField` whose
 * trailing slot is a ghost/neutral DS `IconButton`, so it shares the label,
 * hint, error, required and size behavior.
 */
const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  (
    {
      showPasswordLabel,
      hidePasswordLabel,
      disabled,
      size = 'md',
      'data-testid': testId,
      ...fieldProps
    },
    ref,
  ) => {
    const [visible, setVisible] = useState(false);
    const toggleTestId = testId
      ? `${testId}-visibility-toggle`
      : 'password-visibility-toggle';

    return (
      <PasswordFieldRoot data-password-field>
        <FormField
          ref={ref}
          size={size}
          disabled={disabled}
          data-testid={testId}
          {...fieldProps}
          type={visible ? 'text' : 'password'}
          trailing={
            <IconButton
              variant="ghost"
              intent="neutral"
              size={TRAILING_BUTTON_SIZE[size]}
              icon={visible ? <IconEyeClosed /> : <IconEyeOpen />}
              data-testid={toggleTestId}
              aria-label={visible ? hidePasswordLabel : showPasswordLabel}
              aria-pressed={visible}
              disabled={disabled}
              // Keep focus in the input while toggling.
              onMouseDown={(event: React.MouseEvent<HTMLButtonElement>) =>
                event.preventDefault()
              }
              onClick={() => setVisible((current) => !current)}
            />
          }
        />
      </PasswordFieldRoot>
    );
  },
);

PasswordField.displayName = 'PasswordField';
export default PasswordField;
