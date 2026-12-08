import React, { forwardRef, useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Popover as PopoverPrimitive } from 'radix-ui';
import { IconClock } from 'design-system/icons/outlined';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { Button, IconButton } from '../../atoms/Button';
import {
  FieldLeadingIcon,
  FieldShell,
  TRAILING_BUTTON_SIZE,
  useFieldContext,
} from '../../utilities/FieldShell';
import {
  Column,
  ColumnTitle,
  Columns,
  Footer,
  List,
  Option,
  Panel,
  TriggerText,
} from './styled';
import type {
  TimePickerLabels,
  TimePickerProps,
  TimeRange,
  TimeValue,
} from './types';

const DEFAULT_LABELS: Required<TimePickerLabels> = {
  from: 'From',
  to: 'To',
  clear: 'Clear',
  done: 'Done',
};

const pad = (n: number) => String(n).padStart(2, '0');
const toMinutes = (t: TimeValue) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const fromMinutes = (mins: number): TimeValue =>
  `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

/** The slot of the list that the time now falls in. */
const nowSlot = (step: number): TimeValue => {
  const d = new Date();
  return fromMinutes(
    Math.floor((d.getHours() * 60 + d.getMinutes()) / step) * step,
  );
};

/** Shows the chosen option second from the top, so the slot before it stays in view. */
const scrollSecond = (list: HTMLElement | null) => {
  if (!list) return;
  const item =
    list.querySelector<HTMLElement>('[aria-selected="true"]') ??
    list.querySelector<HTMLElement>('[data-anchor]');
  if (!item) return;
  // offsetTop (the list is the offset parent) ignores the panel's open scale.
  list.scrollTop = Math.max(0, item.offsetTop - item.offsetHeight - 2);
};

/** Arrow keys move between enabled options; Home / End jump to the ends. */
const onListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
  const opts = Array.from(
    e.currentTarget.querySelectorAll<HTMLElement>(
      '[role="option"]:not([aria-disabled="true"])',
    ),
  );
  const i = opts.indexOf(document.activeElement as HTMLElement);
  let next = -1;
  if (e.key === 'ArrowDown') next = Math.min(opts.length - 1, i + 1);
  else if (e.key === 'ArrowUp') next = Math.max(0, i - 1);
  else if (e.key === 'Home') next = 0;
  else if (e.key === 'End') next = opts.length - 1;
  if (next < 0) return;
  e.preventDefault();
  opts[next].focus();
  opts[next].scrollIntoView?.({ block: 'nearest' });
};

/**
 * One time of day (`mode="time"`) or a from–to range (`mode="range"`). The
 * field is the shared FieldShell (same border, focus, error and sizes as every
 * field) with a clock icon and a clear (X); the list opens below it.
 *
 * With no value, the list starts on the slot of the time now, shown second
 * from the top. The chosen time is light blue with blue semibold text (as in the
 * Date Picker); the time now is semibold. In a range, "To" times before "From"
 * are disabled and the times between are the lightest blue.
 *
 * Values are "HH:mm" (24h) strings; the field shows them in the locale.
 *
 * @example
 * <Field label="Starts at"><TimePicker value={t} onChange={setT} /></Field>
 * <Field label="Shift"><TimePicker mode="range" value={shift} onChange={setShift} /></Field>
 */
export const TimePicker = forwardRef<HTMLButtonElement, TimePickerProps>(
  (props, ref) => {
    const {
      mode = 'time',
      placeholder,
      size: sizeProp,
      invalid: invalidProp,
      disabled,
      required: requiredProp,
      id: idProp,
      step = 15,
      clearable = true,
      locale,
      labels: labelsProp,
      leadingIcon,
      'aria-label': ariaLabel,
      'aria-describedby': describedByProp,
      'data-testid': testId,
      className,
      style,
      defaultOpen = false,
    } = props;
    const labels = { ...DEFAULT_LABELS, ...labelsProp };
    const field = useFieldContext();
    const size = sizeProp ?? field?.size ?? 'md';
    const invalid = invalidProp ?? field?.invalid ?? false;
    const required = requiredProp ?? field?.required ?? false;
    const id = idProp ?? field?.id;
    const describedBy = describedByProp ?? field?.describedBy;
    const isRange = mode === 'range';

    const controlled = props.value !== undefined;
    const [inner, setInner] = useState<TimeValue | null | TimeRange>(
      (props.defaultValue as TimeValue | null | TimeRange) ??
        (isRange ? [null, null] : null),
    );
    const value = (controlled ? props.value : inner) as
      | TimeValue
      | null
      | TimeRange;
    const commit = (next: TimeValue | null | TimeRange) => {
      if (!controlled) setInner(next);
      (props.onChange as ((v: unknown) => void) | undefined)?.(next);
    };

    const range = (isRange ? (value as TimeRange) : [null, null]) as TimeRange;
    const single = isRange ? null : (value as TimeValue | null) ?? null;
    const hasValue = isRange ? !!(range[0] || range[1]) : !!single;

    // What the list shows as chosen before anything is committed: the slot of
    // the time now (single, or "From" in a range).
    const initialDraft = () => (isRange ? range[0] : single) ?? nowSlot(step);
    const [draft, setDraft] = useState<TimeValue>(initialDraft);
    const [open, setOpen] = useState(defaultOpen);
    const handleOpenChange = (next: boolean) => {
      if (next) setDraft(initialDraft());
      setOpen(next);
    };

    const options = useMemo(() => {
      const out: TimeValue[] = [];
      for (let m = 0; m < 24 * 60; m += step) out.push(fromMinutes(m));
      return out;
    }, [step]);

    const fmt = useMemo(
      () =>
        new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }),
      [locale],
    );
    const label = (t: TimeValue) => {
      const d = new Date(2000, 0, 1);
      d.setHours(0, toMinutes(t), 0, 0);
      return fmt.format(d);
    };

    const text = isRange
      ? range[0] || range[1]
        ? `${range[0] ? label(range[0]) : '…'} – ${
            range[1] ? label(range[1]) : '…'
          }`
        : ''
      : single
      ? label(single)
      : '';

    const now = nowSlot(step);
    const from = isRange ? range[0] ?? draft : null;

    const renderList = (
      column: 'single' | 'from' | 'to',
      chosen: TimeValue | null,
      onPick: (t: TimeValue) => void,
      title?: string,
    ) => {
      const fromMins = from ? toMinutes(from) : -1;
      // "To" with nothing chosen: anchor the scroll on the first time after "From".
      const anchor =
        column === 'to' && !chosen && from
          ? fromMinutes(fromMins + step)
          : null;
      return (
        <Column>
          {title ? (
            <ColumnTitle id={testId ? `${testId}-${column}-title` : undefined}>
              {title}
            </ColumnTitle>
          ) : null}
          <List
            role="listbox"
            aria-label={title ?? ariaLabel ?? 'Time'}
            data-column={column}
            onKeyDown={onListKeyDown}
            data-testid={testId ? `${testId}-${column}-list` : undefined}
          >
            {options.map((t) => {
              const mins = toMinutes(t);
              const disabledOpt =
                column === 'to' && from !== null && mins <= fromMins;
              const selected = chosen === t;
              const inRange =
                column === 'to' &&
                !!from &&
                !!chosen &&
                mins > fromMins &&
                mins < toMinutes(chosen);
              return (
                <Option
                  key={t}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  aria-disabled={disabledOpt || undefined}
                  tabIndex={selected || (!chosen && t === anchor) ? 0 : -1}
                  data-now={t === now || undefined}
                  data-in-range={inRange || undefined}
                  data-anchor={t === anchor || undefined}
                  onClick={() => {
                    if (!disabledOpt) onPick(t);
                  }}
                >
                  {label(t)}
                </Option>
              );
            })}
          </List>
        </Column>
      );
    };

    const panel = isRange ? (
      <Columns>
        {renderList(
          'from',
          range[0] ?? draft,
          (t) => {
            setDraft(t);
            // Keep "To" only while it is still after "From".
            const to =
              range[1] && toMinutes(range[1]) > toMinutes(t) ? range[1] : null;
            commit([t, to]);
          },
          labels.from,
        )}
        {renderList(
          'to',
          range[1],
          (t) => {
            commit([range[0] ?? draft, t]);
            setOpen(false);
          },
          labels.to,
        )}
      </Columns>
    ) : (
      renderList('single', single ?? draft, (t) => {
        commit(t);
        setOpen(false);
      })
    );

    return (
      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <PopoverPrimitive.Trigger asChild disabled={disabled}>
          <FieldShell
            as="button"
            ref={ref}
            type="button"
            id={id}
            $size={size}
            $hasTrailing={clearable && hasValue && !disabled}
            data-invalid={invalid || undefined}
            data-disabled={disabled || undefined}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            aria-label={ariaLabel}
            aria-describedby={describedBy}
            aria-haspopup="dialog"
            data-testid={testId}
            className={className}
            style={style}
          >
            <FieldLeadingIcon $size={size} aria-hidden>
              {leadingIcon ?? <IconClock />}
            </FieldLeadingIcon>
            <TriggerText $placeholder={!hasValue}>
              {hasValue ? text : placeholder}
            </TriggerText>
            {clearable && hasValue && !disabled ? (
              <IconButton
                variant="ghost"
                intent="neutral"
                size={TRAILING_BUTTON_SIZE[size]}
                icon={<IconCrossSmall />}
                aria-label={labels.clear}
                tooltip={false}
                data-testid={testId ? `${testId}-clear` : undefined}
                onPointerDown={(e: React.PointerEvent) => e.stopPropagation()}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  commit(isRange ? [null, null] : null);
                }}
              />
            ) : null}
          </FieldShell>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <Panel
            align="start"
            sideOffset={4}
            data-testid={testId ? `${testId}-panel` : undefined}
            // Focus the chosen time and show it second from the top.
            onOpenAutoFocus={(e: Event) => {
              const root = e.currentTarget as HTMLElement;
              const first = root.querySelector<HTMLElement>(
                '[role="option"][tabindex="0"]',
              );
              if (first) {
                e.preventDefault();
                first.focus({ preventScroll: true });
              }
              setTimeout(
                () =>
                  root
                    .querySelectorAll<HTMLElement>('[role="listbox"]')
                    .forEach(scrollSecond),
                0,
              );
            }}
          >
            {panel}
            {clearable || isRange ? (
              <Footer>
                {clearable ? (
                  <Button
                    variant="ghost"
                    intent="neutral"
                    size="sm"
                    onClick={() => {
                      setDraft(nowSlot(step));
                      commit(isRange ? [null, null] : null);
                    }}
                  >
                    {labels.clear}
                  </Button>
                ) : null}
                {isRange ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      // Nothing picked yet: Done keeps "From" on the time now.
                      if (!range[0]) commit([draft, range[1]]);
                      setOpen(false);
                    }}
                  >
                    {labels.done}
                  </Button>
                ) : null}
              </Footer>
            ) : null}
          </Panel>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);

TimePicker.displayName = 'TimePicker';

export type {
  TimePickerProps,
  TimeRange,
  TimeValue,
  TimePickerLabels,
} from './types';
export default TimePicker;
