import React from 'react';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import { IconColumns3 } from 'design-system/icons/outlined';
import { Button } from '../../atoms/Button';
import { Combobox } from '../Combobox';
import type { ColumnsMenuProps } from './types';

/**
 * "Columns" control for a list toolbar: an outline dropdown (md) that opens a
 * multiple `Combobox` without search or counter, with a grip on each row to
 * reorder. Tick to show or hide a column; drag the grip (or focus it and use
 * Space and the arrows) to move it. A `locked` column (the id) stays ticked.
 * It only draws: which columns show and in what order stays with the screen.
 *
 * @example
 * <ColumnsMenu value={columns} onValueChange={setColumns} />
 */
export const ColumnsMenu = ({
  value,
  onValueChange,
  labels,
  disabled,
  'data-testid': testId,
}: ColumnsMenuProps) => {
  const title = labels?.columns ?? 'Columns';
  const byKey = new Map(value.map((c) => [c.key, c]));

  return (
    <Combobox
      multiple
      searchable={false}
      showSummary={false}
      reorderable
      aria-label={labels?.panel ?? title}
      disabled={disabled}
      labels={labels?.move ? { move: labels.move } : undefined}
      options={value.map((c) => ({
        value: c.key,
        label: c.label,
        disabled: c.locked,
      }))}
      value={value.filter((c) => c.visible).map((c) => c.key)}
      onValueChange={(keys: string[]) =>
        onValueChange(
          value.map((c) => ({
            ...c,
            visible: c.locked || keys.includes(c.key),
          })),
        )
      }
      onReorder={(keys: string[]) =>
        onValueChange(
          keys.map((k) => byKey.get(k)).filter(Boolean) as typeof value,
        )
      }
      renderTrigger={() => (
        <Button
          variant="outline"
          intent="neutral"
          size="md"
          disabled={disabled}
          data-testid={testId}
          leadingIcon={<IconColumns3 aria-hidden />}
          trailingIcon={<IconChevronDownSmall aria-hidden />}
        >
          {title}
        </Button>
      )}
    />
  );
};

export type {
  ColumnsMenuItem,
  ColumnsMenuLabels,
  ColumnsMenuProps,
} from './types';
