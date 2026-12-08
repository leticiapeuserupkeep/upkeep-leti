import React, { forwardRef } from 'react';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import { IconSettingsSliderThree } from 'design-system/icons/outlined';
import { Button } from '../../atoms/Button';
import {
  Actions,
  Chips,
  Divider,
  FilterButton,
  FilterRow,
  Root,
} from './styled';
import type { FilterBarProps, FilterChipProps } from './types';

const toList = (value?: string | string[]) =>
  (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean);

/**
 * One filter, as a gray outline button: "Status" at rest; the same button with
 * a soft blue count badge ("Status 2") when it has values. It is a plain button, so it works as the trigger of a Dropdown
 * or Combobox (`asChild`) that holds the choices.
 *
 * @example
 * <Dropdown.Trigger>
 *   <FilterChip label="Status" value={['Open', 'On hold']} />
 * </Dropdown.Trigger>
 */
export const FilterChip = forwardRef<HTMLButtonElement, FilterChipProps>(
  ({ label, value, size = 'md', type = 'button', ...rest }, ref) => {
    const count = toList(value).length;
    const active = count > 0;
    return (
      <FilterButton
        ref={ref}
        type={type}
        size={size}
        variant="outline"
        intent="neutral"
        trailingIcon={<IconChevronDownSmall aria-hidden />}
        badge={active ? count : undefined}
        badgeTone="accent"
        data-active={active || undefined}
        data-rest={!active}
        {...rest}
      >
        {label}
      </FilterButton>
    );
  },
);
FilterChip.displayName = 'FilterChip';

/**
 * The filter row of a list: the "Filters" button, the quick-filter chips,
 * "Reset" and the view actions, with no background and 12px above and below.
 * The results count and Sort / Columns / Search are a separate component,
 * `ListToolbar`; use them together or apart. It only draws: the filters, URL
 * params and saved views stay with the screen.
 *
 * @example
 * <FilterBar
 *   allFilters={{ count: 2, onClick: openFilters }}
 *   showReset
 *   onReset={reset}
 * >
 *   <FilterChip label="Status" value={['Open']} />
 * </FilterBar>
 */
export const FilterBar = ({
  children,
  allFilters,
  showReset = false,
  onReset,
  resetLabel = 'Reset',
  actions,
  'aria-label': ariaLabel = 'Filters',
  'data-testid': testId,
}: FilterBarProps) => {
  const count = allFilters?.count ?? 0;
  return (
    <Root role="group" aria-label={ariaLabel} data-testid={testId}>
      <FilterRow>
        {allFilters ? (
          <>
            <FilterButton
              size="md"
              variant="outline"
              intent="neutral"
              leadingIcon={<IconSettingsSliderThree aria-hidden />}
              badge={count > 0 ? count : undefined}
              badgeTone="accent"
              data-rest={count === 0}
              onClick={allFilters.onClick}
              data-testid={testId ? `${testId}-all-filters` : undefined}
            >
              {allFilters.label ?? 'Filters'}
            </FilterButton>
            {children ? <Divider aria-hidden /> : null}
          </>
        ) : null}
        {children ? <Chips>{children}</Chips> : null}
        {showReset ? (
          <Button
            size="md"
            variant="ghost"
            intent="base"
            onClick={onReset}
            data-testid={testId ? `${testId}-reset` : undefined}
          >
            {resetLabel}
          </Button>
        ) : null}
        {actions ? <Actions>{actions}</Actions> : null}
      </FilterRow>
    </Root>
  );
};

export type { FilterBarProps, FilterChipProps } from './types';
export default FilterBar;
