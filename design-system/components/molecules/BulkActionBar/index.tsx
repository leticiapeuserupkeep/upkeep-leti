import React, { useRef } from 'react';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { Combobox } from '../Combobox';
import { Dropdown } from '../Dropdown';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import { IconDotGrid1x3Horizontal } from 'design-system/icons/outlined';
import {
  Actions,
  Banner,
  Bar,
  BarButton,
  Count,
  Divider,
  IconAction,
  Stack,
} from './styled';
import type {
  BulkAction,
  BulkActionBarLabels,
  BulkActionBarProps,
} from './types';

const DEFAULT_LABELS: Required<BulkActionBarLabels> = {
  selected: (n) => `${n} selected`,
  more: 'More',
  clear: 'Clear selection',
};

/** The list a picker opens is attached to the bar, this wide. */
const PICKER_WIDTH = 320;

const MoreItem = ({
  action,
  testId,
}: {
  action: BulkAction;
  testId?: string;
}) => {
  const { picker } = action;
  if (picker) {
    return (
      <Dropdown.Sub>
        <Dropdown.SubTrigger
          leadingIcon={action.icon}
          disabled={action.disabled}
          data-testid={testId}
        >
          {action.label}
        </Dropdown.SubTrigger>
        <Dropdown.SubContent>
          {picker.options.map((o) => (
            <Dropdown.Item
              key={o.value}
              disabled={o.disabled}
              onSelect={() => picker.onSelect(o.value)}
            >
              {o.label}
            </Dropdown.Item>
          ))}
        </Dropdown.SubContent>
      </Dropdown.Sub>
    );
  }
  return (
    <Dropdown.Item
      leadingIcon={action.icon}
      variant={action.destructive ? 'destructive' : 'default'}
      disabled={action.disabled}
      onSelect={() => action.onClick?.()}
      data-testid={testId}
    >
      {action.label}
    </Dropdown.Item>
  );
};

/**
 * The bar that appears when rows are selected: "2 selected", the actions and
 * an x to clear. An action that needs a value (Update status, Update
 * assignee) does not open a modal: its button opens the list right there (the
 * DS Combobox, with search and an optional filter) and picking an option runs
 * it. Actions beyond `maxVisible` go in a ··· icon button menu.
 *
 * It only draws: the selection and what each action does stay with the screen.
 *
 * @example
 * <BulkActionBar count={2} onClear={clear} actions={[
 *   { key: 'status', label: 'Update Status', picker: { options, onSelect } },
 *   { key: 'delete', label: 'Delete', destructive: true, onClick: remove },
 * ]} />
 */
export const BulkActionBar = ({
  count,
  actions,
  onClear,
  maxVisible = 3,
  placement = 'floating',
  message,
  banner,
  moreTestId,
  labels: labelsProp,
  className,
  style,
  'data-testid': testId,
}: BulkActionBarProps) => {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const barRef = useRef<HTMLDivElement>(null);
  if (count <= 0 && !message) return null;

  const overflow = actions.length > maxVisible;
  const visible = overflow ? actions.slice(0, maxVisible - 1) : actions;
  const hidden = overflow ? actions.slice(maxVisible - 1) : [];
  const id = (suffix: string) => (testId ? `${testId}-${suffix}` : undefined);

  const nameOf = (a: BulkAction) =>
    typeof a.label === 'string' ? a.label : undefined;

  return (
    <Stack
      $floating={placement === 'floating'}
      className={className}
      style={style}
      data-testid={testId}
    >
      {banner && !message ? (
        <Banner data-testid={id('banner')}>{banner}</Banner>
      ) : null}
      <Bar ref={barRef} role="toolbar" aria-label={labels.selected(count)}>
        {message ? (
          <span data-testid={id('message')}>{message}</span>
        ) : (
          <>
            <Count data-testid={id('count')}>{labels.selected(count)}</Count>
            <Divider aria-hidden />
            <Actions>
              {visible.map((a) => {
                const actionId = a['data-testid'] ?? id(`action-${a.key}`);
                if (a.render) return <span key={a.key}>{a.render}</span>;
                return a.picker ? (
                  <Combobox
                    key={a.key}
                    side="top"
                    anchorRef={barRef}
                    panelWidth={PICKER_WIDTH}
                    aria-label={nameOf(a)}
                    options={a.picker.options}
                    filter={a.picker.filter}
                    labels={a.picker.labels}
                    onSearchChange={a.picker.onSearchChange}
                    loading={a.picker.loading}
                    onOpenChange={a.picker.onOpenChange}
                    disabled={a.disabled}
                    value=""
                    onValueChange={(v: string) => v && a.picker?.onSelect(v)}
                    renderTrigger={() => (
                      <BarButton
                        type="button"
                        disabled={a.disabled}
                        data-testid={actionId}
                      >
                        {a.label}
                        <IconChevronDownSmall aria-hidden />
                      </BarButton>
                    )}
                  />
                ) : (
                  <BarButton
                    key={a.key}
                    type="button"
                    disabled={a.disabled}
                    onClick={a.onClick}
                    data-testid={actionId}
                  >
                    {a.label}
                  </BarButton>
                );
              })}
              {hidden.length ? (
                <>
                  <Divider aria-hidden />
                  <Dropdown.Root>
                    <Dropdown.Trigger>
                      <IconAction
                        type="button"
                        aria-label={labels.more}
                        data-testid={moreTestId ?? id('more')}
                      >
                        <IconDotGrid1x3Horizontal />
                      </IconAction>
                    </Dropdown.Trigger>
                    <Dropdown.Content align="end" side="top" minWidth={200}>
                      {hidden.map((a) => (
                        <MoreItem
                          key={a.key}
                          action={a}
                          testId={a['data-testid'] ?? id(`more-${a.key}`)}
                        />
                      ))}
                    </Dropdown.Content>
                  </Dropdown.Root>
                </>
              ) : null}
            </Actions>
            <IconAction
              type="button"
              aria-label={labels.clear}
              onClick={onClear}
              data-testid={id('clear')}
            >
              <IconCrossSmall />
            </IconAction>
          </>
        )}
      </Bar>
    </Stack>
  );
};

export type * from './types';
export default BulkActionBar;
