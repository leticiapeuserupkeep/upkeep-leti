import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { ChangeEvent, KeyboardEvent, Ref } from 'react';
import { IconMagnifyingGlass } from 'design-system/icons/outlined';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { Input } from '../../atoms/Input';
import { IconButton } from '../../atoms/Button';
import { TRAILING_BUTTON_SIZE } from '../../utilities/FieldShell';
import type { SearchFieldProps } from './types';

const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as React.MutableRefObject<T | null>).current = value;
};

/**
 * Search box for lists, tables and pickers. Matches the Figma Web Kit
 * "search-bar": a DS `Input` with a magnifying glass and a clear button that
 * shows once there is text. Escape also clears.
 *
 * Works controlled (`value` + `onValueChange`) or uncontrolled
 * (`defaultValue`). `debounceMs` delays `onValueChange` while typing.
 *
 * @example
 * <SearchField
 *   aria-label={t('workOrders.search')}
 *   clearLabel={t('common.clearSearch')}
 *   placeholder={t('common.search')}
 *   size="sm"
 *   debounceMs={300}
 *   onValueChange={setQuery}
 * />
 */
const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  (
    {
      value: valueProp,
      defaultValue = '',
      onValueChange,
      debounceMs,
      onClear,
      clearLabel,
      onChange,
      onKeyDown,
      size = 'md',
      disabled,
      readOnly,
      'data-testid': testId,
      ...inputProps
    },
    forwardedRef,
  ) => {
    const isControlled = valueProp !== undefined;
    const [innerValue, setInnerValue] = useState(defaultValue);
    const value = isControlled ? valueProp : innerValue;

    const inputRef = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        assignRef(forwardedRef, node);
      },
      [forwardedRef],
    );

    // Debounced notify; clearing flushes immediately.
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const cancelPending = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
    };
    useEffect(() => cancelPending, []);

    const notify = (next: string, immediate = false) => {
      if (!onValueChange) return;
      cancelPending();
      if (immediate || !debounceMs) {
        onValueChange(next);
        return;
      }
      timer.current = setTimeout(() => onValueChange(next), debounceMs);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setInnerValue(event.target.value);
      onChange?.(event);
      notify(event.target.value);
    };

    const clear = () => {
      if (!isControlled) setInnerValue('');
      notify('', true);
      onClear?.();
      inputRef.current?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === 'Escape' && value) {
        // Keep Escape from also closing a surrounding dialog or popover.
        event.stopPropagation();
        clear();
      }
    };

    const canClear = Boolean(value) && !disabled && !readOnly;

    return (
      <Input
        ref={setRefs}
        type="search"
        size={size}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        readOnly={readOnly}
        data-testid={testId}
        leadingIcon={<IconMagnifyingGlass />}
        trailing={
          canClear ? (
            <IconButton
              variant="ghost"
              intent="neutral"
              size={TRAILING_BUTTON_SIZE[size]}
              icon={<IconCrossSmall />}
              aria-label={clearLabel}
              data-testid={testId ? `${testId}-clear` : undefined}
              // Keep focus in the input while clearing.
              onMouseDown={(event: React.MouseEvent<HTMLButtonElement>) =>
                event.preventDefault()
              }
              onClick={clear}
            />
          ) : null
        }
        {...inputProps}
      />
    );
  },
);

SearchField.displayName = 'SearchField';
export default SearchField;
export { SearchField };
