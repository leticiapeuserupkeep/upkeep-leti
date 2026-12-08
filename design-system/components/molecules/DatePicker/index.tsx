import React, { forwardRef, useMemo, useState } from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Popover as PopoverPrimitive } from 'radix-ui';
import { IconCalendar2 } from 'design-system/icons/outlined';
import { IconCalendarClock } from 'design-system/icons/outlined';
import { IconChevronLeftSmall } from 'design-system/icons/outlined';
import { IconChevronRightSmall } from 'design-system/icons/outlined';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { Button, IconButton } from '../../atoms/Button';
import {
  FieldLeadingIcon,
  FieldShell,
  TRAILING_BUTTON_SIZE,
  useFieldContext,
} from '../../utilities/FieldShell';
import {
  CalendarStyles,
  Footer,
  FooterEnd,
  Header,
  Main,
  Panel,
  PresetButton,
  Presets,
  TriggerText,
} from './styled';
import type { DatePickerLabels, DatePickerProps, DateRange } from './types';

const DEFAULT_LABELS: Required<DatePickerLabels> = {
  clear: 'Clear',
  today: 'Today',
  done: 'Done',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  time: 'Time',
};

const sameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.toDateString() === b.toDateString();

/**
 * Date, date and time, or a date range in one field. The field is the shared
 * FieldShell (same border, focus, error and sizes as every field) with a
 * calendar icon and a clear (X); the calendar opens in a panel below it
 * (base motion), with optional presets on the left.
 *
 * Chosen days, range ends and times are light blue with blue semibold text, so
 * Done stays the one strong action; the days in a range are the lightest blue;
 * today is semibold with a 1px light border and a blue dot. Keyboard: arrows move, Enter
 * picks, Page Up/Down change month, Escape closes.
 *
 * The calendar engine is react-datepicker, restyled with DS tokens.
 *
 * @example
 * <Field label="Due date"><DatePicker value={due} onChange={setDue} /></Field>
 * <Field label="Starts"><DatePicker mode="datetime" value={start} onChange={setStart} /></Field>
 * <DatePicker mode="range" value={range} onChange={setRange} presets={…} aria-label="Created" />
 */
export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  (props, ref) => {
    const {
      mode = 'date',
      placeholder,
      size: sizeProp,
      invalid: invalidProp,
      disabled,
      required: requiredProp,
      id: idProp,
      minDate,
      maxDate,
      clearable = true,
      presets,
      weekStartsOn = 0,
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

    // Value, controlled or not. Ranges are [start, end]; others a Date or null.
    const controlled = props.value !== undefined;
    const [inner, setInner] = useState<Date | null | DateRange>(
      (props.defaultValue as Date | null | DateRange) ??
        (isRange ? [null, null] : null),
    );
    const value = (controlled ? props.value : inner) as Date | null | DateRange;
    const commit = (next: Date | null | DateRange) => {
      if (!controlled) setInner(next);
      (props.onChange as ((v: unknown) => void) | undefined)?.(next);
    };
    const [open, setOpen] = useState(defaultOpen);
    const timeStep =
      'timeStep' in props && props.timeStep ? props.timeStep : 15;

    /** Now, floored to the time list's step: the slot the current time is in. */
    const currentSlot = () => {
      const d = new Date();
      d.setSeconds(0, 0);
      d.setMinutes(Math.floor(d.getMinutes() / timeStep) * timeStep);
      return d;
    };
    // datetime: what the calendar and time list show as chosen. With no value
    // yet it starts at today and the current time slot; it is committed when a
    // day or time is picked, or with Done.
    const [draft, setDraft] = useState<Date | null>(() =>
      mode === 'datetime' && defaultOpen
        ? ((props.value ?? props.defaultValue) as Date | null | undefined) ??
          currentSlot()
        : null,
    );

    const range = (isRange ? (value as DateRange) : [null, null]) as DateRange;
    const single = (isRange ? null : (value as Date | null)) ?? null;
    const hasValue = isRange ? !!(range[0] || range[1]) : !!single;

    const handleOpenChange = (next: boolean) => {
      if (next && mode === 'datetime') setDraft(single ?? currentSlot());
      setOpen(next);
    };

    const fmt = useMemo(() => {
      const date = new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const dateTime = new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
      return { date, dateTime };
    }, [locale]);

    const text = (() => {
      if (isRange) {
        const [s, e] = range;
        if (!s && !e) return '';
        return `${s ? fmt.date.format(s) : '…'} – ${
          e ? fmt.date.format(e) : '…'
        }`;
      }
      if (!single) return '';
      return mode === 'datetime'
        ? fmt.dateTime.format(single)
        : fmt.date.format(single);
    })();

    const isPresetActive = (p: Date | DateRange) =>
      Array.isArray(p)
        ? sameDay(p[0], range[0]) && sameDay(p[1], range[1])
        : sameDay(p, single);

    const headerRenderer = ({
      date,
      decreaseMonth,
      increaseMonth,
      prevMonthButtonDisabled,
      nextMonthButtonDisabled,
    }: {
      date: Date;
      decreaseMonth: () => void;
      increaseMonth: () => void;
      prevMonthButtonDisabled: boolean;
      nextMonthButtonDisabled: boolean;
    }) => (
      <Header>
        <IconButton
          variant="ghost"
          intent="neutral"
          size="sm"
          icon={<IconChevronLeftSmall />}
          aria-label={labels.previousMonth}
          onClick={decreaseMonth}
          disabled={prevMonthButtonDisabled}
        />
        <span aria-live="polite">
          {new Intl.DateTimeFormat(locale, {
            month: 'long',
            year: 'numeric',
          }).format(date)}
        </span>
        <IconButton
          variant="ghost"
          intent="neutral"
          size="sm"
          icon={<IconChevronRightSmall />}
          aria-label={labels.nextMonth}
          onClick={increaseMonth}
          disabled={nextMonthButtonDisabled}
        />
      </Header>
    );

    const common = {
      inline: true as const,
      minDate,
      maxDate,
      calendarStartDay: weekStartsOn,
      renderCustomHeader: headerRenderer,
      disabledKeyboardNavigation: false,
    };

    const calendar = isRange ? (
      <ReactDatePicker
        {...common}
        selectsRange
        startDate={range[0]}
        endDate={range[1]}
        selected={range[0]}
        onChange={(dates: [Date | null, Date | null]) => {
          commit(dates);
          if (dates[0] && dates[1]) setOpen(false);
        }}
      />
    ) : (
      <ReactDatePicker
        {...common}
        selected={mode === 'datetime' ? single ?? draft : single}
        showTimeSelect={mode === 'datetime'}
        timeIntervals={timeStep}
        timeCaption={labels.time}
        onChange={(d: Date | null) => {
          if (mode === 'datetime') setDraft(d);
          commit(d);
          if (mode === 'date') setOpen(false);
        }}
      />
    );

    return (
      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <CalendarStyles />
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
              {leadingIcon ??
                (mode === 'datetime' ? (
                  <IconCalendarClock />
                ) : (
                  <IconCalendar2 />
                ))}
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
            className="ds-calendar"
            data-testid={testId ? `${testId}-panel` : undefined}
            // Focus the chosen day (or today), not the first button: arrows work
            // at once and the month buttons' tooltips don't pop up on open.
            onOpenAutoFocus={(e: Event) => {
              const panel = e.currentTarget as HTMLElement;
              const day = panel.querySelector<HTMLElement>(
                '.react-datepicker__day[tabindex="0"]',
              );
              if (day) {
                e.preventDefault();
                day.focus();
              }
              // Time list: show the chosen time second from the top, so the
              // slot before it stays in view. Runs after the engine's own scroll.
              setTimeout(() => {
                const list = panel.querySelector<HTMLElement>(
                  '.react-datepicker__time-list',
                );
                const item = list?.querySelector<HTMLElement>(
                  '.react-datepicker__time-list-item--selected',
                );
                if (!list || !item) return;
                // offsetTop (the list is the offset parent) ignores the open scale.
                list.scrollTop = Math.max(
                  0,
                  item.offsetTop - item.offsetHeight,
                );
              }, 0);
            }}
          >
            {presets?.length ? (
              <Presets>
                {presets.map((p) => (
                  <PresetButton
                    key={p.label}
                    type="button"
                    $active={isPresetActive(p.value)}
                    onClick={() => {
                      commit(p.value as Date | DateRange);
                      setOpen(false);
                    }}
                  >
                    {p.label}
                  </PresetButton>
                ))}
              </Presets>
            ) : null}
            <Main>
              {calendar}
              <Footer>
                <Button
                  variant="ghost"
                  intent="base"
                  size="sm"
                  onClick={() => {
                    const now =
                      mode === 'datetime' ? currentSlot() : new Date();
                    if (isRange) commit([now, now]);
                    else {
                      if (mode === 'datetime') setDraft(now);
                      commit(now);
                    }
                    if (mode !== 'datetime') setOpen(false);
                  }}
                >
                  {labels.today}
                </Button>
                <FooterEnd>
                  {clearable ? (
                    <Button
                      variant="ghost"
                      intent="neutral"
                      size="sm"
                      onClick={() => {
                        setDraft(null);
                        commit(isRange ? [null, null] : null);
                      }}
                    >
                      {labels.clear}
                    </Button>
                  ) : null}
                  {mode === 'datetime' ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        // Nothing picked yet: Done keeps today at the current time.
                        if (!single && draft) commit(draft);
                        setOpen(false);
                      }}
                    >
                      {labels.done}
                    </Button>
                  ) : null}
                </FooterEnd>
              </Footer>
            </Main>
          </Panel>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);

DatePicker.displayName = 'DatePicker';

export type {
  DatePickerProps,
  DateRange,
  DatePickerPreset,
  DatePickerLabels,
} from './types';
export default DatePicker;
