import React from 'react';
import styled from 'styled-components';
import { IconArrowDown } from 'design-system/icons/outlined';
import { IconArrowUp } from 'design-system/icons/outlined';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import { IconSortArrowUpDown } from 'design-system/icons/outlined';
import { Button, IconButton } from '../../atoms/Button';
import { Dropdown } from '../Dropdown';
import type { SortMenuLabels, SortMenuProps, SortValue } from './types';

/** The chosen field: a lighter gray than the menu's usual chosen row. */
const FieldItem = styled(Dropdown.Item)`
  &[data-state='checked'] {
    background-color: var(--color-background-subtle);
  }
`;

const DEFAULT_LABELS: Required<SortMenuLabels> = {
  sort: 'Sort',
  sortBy: 'Sort',
  ascending: 'Ascending',
  descending: 'Descending',
};

/**
 * Sort control for a list toolbar: an outline dropdown (md, like a filter chip) that opens a menu of fields.
 *
 * - click a field → sorted descending; the chosen row gets a gray background and
 *   a small soft-blue arrow button at its right;
 * - the arrow button flips the order in one click (descending ↔ ascending);
 * - click the row again → ascending; a third click → not sorted.
 *
 * Picking another field starts it at descending. The menu stays open. It only
 * draws: the sort state stays with the screen.
 *
 * @example
 * <SortMenu options={[{ value: 'dueDate', label: 'Due date' }]}
 *   value={sort} onValueChange={setSort} />
 */
export const SortMenu = ({
  options,
  value,
  onValueChange,
  labels: labelsProp,
  disabled,
  'data-testid': testId,
}: SortMenuProps) => {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const current = options.find((o) => o.value === value?.key);

  const next = (key: string): SortValue => {
    if (value?.key !== key) return { key, direction: 'desc' };
    if (value.direction === 'desc') return { key, direction: 'asc' };
    return null;
  };

  const TriggerIcon = !value
    ? IconSortArrowUpDown
    : value.direction === 'desc'
    ? IconArrowDown
    : IconArrowUp;

  return (
    <Dropdown.Root>
      <Dropdown.Trigger asChild disabled={disabled}>
        <Button
          variant="outline"
          intent="neutral"
          size="md"
          leadingIcon={<TriggerIcon />}
          trailingIcon={<IconChevronDownSmall aria-hidden />}
          data-testid={testId}
        >
          {current ? `${labels.sortBy}: ${current.label}` : labels.sort}
        </Button>
      </Dropdown.Trigger>
      <Dropdown.Content align="end" minWidth={200}>
        {options.map((o) => {
          const selected = o.value === value?.key;
          const Arrow =
            value?.direction === 'asc' ? IconArrowUp : IconArrowDown;
          return (
            <FieldItem
              key={o.value}
              // Keep the menu open: the arrow button flips the order.
              onSelect={(e: Event) => {
                e.preventDefault();
                onValueChange(next(o.value));
              }}
              trailing={
                selected && value ? (
                  <IconButton
                    variant="soft"
                    intent="base"
                    size="xs"
                    icon={<Arrow />}
                    aria-label={
                      value.direction === 'asc'
                        ? labels.ascending
                        : labels.descending
                    }
                    tooltip={false}
                    // Not a row click: only flip the order.
                    onPointerUp={(e: React.PointerEvent) => e.stopPropagation()}
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      onValueChange({
                        key: value.key,
                        direction: value.direction === 'asc' ? 'desc' : 'asc',
                      });
                    }}
                    data-testid={testId ? `${testId}-direction` : undefined}
                  />
                ) : undefined
              }
              data-state={selected ? 'checked' : undefined}
              data-testid={testId ? `${testId}-option-${o.value}` : undefined}
            >
              {o.label}
            </FieldItem>
          );
        })}
      </Dropdown.Content>
    </Dropdown.Root>
  );
};

export type * from './types';
