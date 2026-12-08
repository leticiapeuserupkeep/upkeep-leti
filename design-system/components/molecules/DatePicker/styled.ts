import styled, { createGlobalStyle } from 'styled-components';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Popover as PopoverPrimitive } from 'radix-ui';
import { floatingMotion } from '../../utilities/motion';

export const TriggerText = styled.span<{ $placeholder: boolean }>`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: ${({ $placeholder }: { $placeholder: boolean }) =>
    $placeholder ? 'var(--color-text-muted)' : 'var(--color-text-default)'};
`;

/**
 * Panel: presets (optional) | main. No outer padding, so the presets column
 * and its border run the full height; each part pads itself (12px).
 */
export const Panel = styled(PopoverPrimitive.Content)`
  box-sizing: border-box;
  z-index: var(--layer-popover);
  display: flex;
  padding: 0;
  gap: var(--space-sm); /* 12px between presets and calendar */
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-5);
  color: var(--color-text-default);
  font-family: inherit;
  outline: none;
  ${floatingMotion}
`;

export const Presets = styled.div`
  display: flex;
  box-sizing: border-box;
  flex-direction: column;
  gap: var(--space-3xs);
  align-self: stretch;
  min-width: 132px;
  padding: var(--space-sm);
  border-right: 1px solid var(--color-border-neutral-base);
`;

export const PresetButton = styled.button<{ $active: boolean }>`
  all: unset;
  box-sizing: border-box;
  padding: var(--space-2xs-plus) var(--space-xs);
  border-radius: var(--radius-2xs);
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  cursor: pointer;
  background-color: ${({ $active }: { $active: boolean }) =>
    $active ? 'var(--color-surface-neutral-soft-rest)' : 'transparent'};
  font-weight: ${({ $active }: { $active: boolean }) =>
    $active ? 'var(--font-weight-medium)' : 'var(--font-weight-regular)'};
  transition: background-color var(--motion-duration-fast)
    var(--motion-ease-standard);

  &:hover {
    background-color: var(--color-background-subtle);
  }
  &:focus-visible {
    box-shadow: var(--control-ring-focus);
  }
`;

export const Main = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-xs); /* 8px between calendar and footer */
  padding: var(--space-sm);
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0 var(--space-2xs);
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  font-weight: var(--font-weight-semibold);
`;

export const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-xs);
  padding-top: var(--space-xs);
  border-top: 1px solid var(--color-border-neutral-base);
`;

export const FooterEnd = styled.span`
  display: flex;
  gap: var(--space-xs);
`;

/**
 * Restyles react-datepicker (the calendar engine) with DS tokens, scoped to
 * `.ds-calendar`. Days are 32px, radius 4, 2px apart. Chosen days, range ends
 * and times are light blue (accent soft active) with blue semibold text, so
 * Done stays the one strong action; the days between a range are the lightest
 * blue (accent soft rest); hover is subtle gray; today is semibold with a 1px
 * light border and a blue dot; outside-month days are muted.
 */
export const CalendarStyles = createGlobalStyle`
  .ds-calendar .react-datepicker {
    display: flex;
    gap: var(--space-sm);
    border: 0;
    border-radius: 0;
    background: transparent;
    font-family: inherit;
    font-size: var(--text-font-size-sm);
    color: var(--color-text-default);
  }
  .ds-calendar .react-datepicker__month-container { float: none; }
  .ds-calendar .react-datepicker__header {
    padding: 0;
    border: 0;
    background: transparent;
  }
  /* 2px between days, across and down. */
  .ds-calendar .react-datepicker__day-names { margin: 0; display: flex; gap: var(--space-3xs); }
  .ds-calendar .react-datepicker__day-name {
    width: var(--control-height-md);
    margin: 0;
    font-size: var(--text-font-size-xs);
    line-height: var(--control-height-md);
    color: var(--color-text-muted);
  }
  .ds-calendar .react-datepicker__month {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-3xs);
  }
  .ds-calendar .react-datepicker__week { display: flex; gap: var(--space-3xs); }
  /* Days follow the Web Kit calendar (Figma: Date Picker › calendar). */
  .ds-calendar .react-datepicker__day {
    position: relative;
    box-sizing: border-box;
    width: var(--control-height-md);
    height: var(--control-height-md);
    margin: 0;
    border-radius: var(--radius-2xs);
    line-height: var(--control-height-md);
    color: var(--color-text-default);
    transition: background-color var(--motion-duration-fast) var(--motion-ease-standard),
      color var(--motion-duration-fast) var(--motion-ease-standard);
  }
  .ds-calendar .react-datepicker__day:hover {
    background-color: var(--color-background-subtle);
    border-radius: var(--radius-2xs);
  }
  .ds-calendar .react-datepicker__day--outside-month { color: var(--color-text-soft); }
  /* Today: semibold, 1px light border, blue dot. */
  .ds-calendar .react-datepicker__day--today {
    font-weight: var(--font-weight-semibold);
    box-shadow: inset 0 0 0 1px var(--color-border-neutral-base);
  }
  .ds-calendar .react-datepicker__day--today::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: 5px;
    width: 4px;
    height: 4px;
    margin-left: -2px;
    border-radius: 9999px;
    background-color: var(--color-surface-accent-strong-rest);
  }
  /* The focused day: no mark on open (focus starts there), a ring only when
     moving with the keyboard. */
  .ds-calendar .react-datepicker__day--keyboard-selected {
    background-color: transparent;
  }
  .ds-calendar .react-datepicker__day:focus { outline: none; }
  .ds-calendar .react-datepicker__day:focus-visible {
    box-shadow: inset 0 0 0 1px var(--color-border-neutral-active);
  }
  /* Days between a range: lightest blue. */
  .ds-calendar .react-datepicker__day--in-range,
  .ds-calendar .react-datepicker__day--in-selecting-range {
    border-radius: var(--radius-2xs);
    background-color: var(--color-surface-accent-soft-rest);
    color: var(--color-text-default);
  }
  .ds-calendar .react-datepicker__day--in-range:hover,
  .ds-calendar .react-datepicker__day--in-selecting-range:hover {
    background-color: var(--color-surface-accent-soft-hover);
  }
  /* Chosen day and range ends: light blue (soft active), blue semibold text. */
  .ds-calendar .react-datepicker__day--selected,
  .ds-calendar .react-datepicker__day--range-start,
  .ds-calendar .react-datepicker__day--range-end,
  .ds-calendar .react-datepicker__day--selecting-range-start {
    border-radius: var(--radius-2xs);
    background-color: var(--color-surface-accent-soft-active);
    color: var(--color-text-accent);
    font-weight: var(--font-weight-semibold);
    box-shadow: none;
  }
  .ds-calendar .react-datepicker__day--selected:hover,
  .ds-calendar .react-datepicker__day--range-start:hover,
  .ds-calendar .react-datepicker__day--range-end:hover {
    background-color: var(--color-surface-accent-soft-active);
  }
  /* The engine paints the focused day dark blue with white text on hover;
     keep our hover there too (today is focused on open). */
  .ds-calendar .react-datepicker__day--keyboard-selected:not([aria-disabled='true']):hover {
    background-color: var(--color-background-subtle);
    color: var(--color-text-default);
  }
  .ds-calendar .react-datepicker__day--in-range.react-datepicker__day--keyboard-selected:hover {
    background-color: var(--color-surface-accent-soft-hover);
  }
  .ds-calendar .react-datepicker__day--selected.react-datepicker__day--keyboard-selected:hover,
  .ds-calendar .react-datepicker__day--range-start.react-datepicker__day--keyboard-selected:hover,
  .ds-calendar .react-datepicker__day--range-end.react-datepicker__day--keyboard-selected:hover {
    background-color: var(--color-surface-accent-soft-active);
    color: var(--color-text-accent);
  }
  /* A chosen day shows no border (today's) nor focus ring: its fill marks it. */
  .ds-calendar .react-datepicker__day--selected.react-datepicker__day,
  .ds-calendar .react-datepicker__day--range-start.react-datepicker__day,
  .ds-calendar .react-datepicker__day--range-end.react-datepicker__day,
  .ds-calendar .react-datepicker__day--selecting-range-start.react-datepicker__day {
    box-shadow: none;
  }
  .ds-calendar .react-datepicker__day--disabled {
    color: var(--color-text-soft);
    cursor: not-allowed;
  }
  .ds-calendar .react-datepicker__day--disabled:hover { background-color: transparent; }

  /* Time list (datetime) */
  .ds-calendar .react-datepicker__time-container {
    float: none;
    width: 112px;
    padding-left: var(--space-md); /* 16px off the calendar */
    border-left: 1px solid var(--color-border-neutral-base);
  }
  .ds-calendar .react-datepicker__time-container .react-datepicker__time {
    background: transparent;
  }
  .ds-calendar .react-datepicker__time-container .react-datepicker__time .react-datepicker__time-box {
    width: 100%;
  }
  .ds-calendar .react-datepicker__header--time {
    padding: 0 0 var(--space-2xs) var(--space-xs);
    text-align: left;
  }
  .ds-calendar .react-datepicker-time__header {
    font-size: var(--text-font-size-sm);
    font-weight: var(--font-weight-semibold);
    line-height: 28px;
  }
  .ds-calendar .react-datepicker__time-list { position: relative; height: 228px !important; }
  .ds-calendar .react-datepicker__time-list-item {
    height: auto !important;
    margin: 0 var(--space-2xs);
    padding: var(--space-2xs-plus) var(--space-xs) !important;
    border-radius: var(--radius-2xs);
    font-size: var(--text-font-size-sm);
    text-align: left;
  }
  .ds-calendar .react-datepicker__time-list-item:hover {
    background-color: var(--color-background-subtle) !important;
  }
  .ds-calendar .react-datepicker__time-list-item--selected {
    background-color: var(--color-surface-accent-soft-active) !important;
    color: var(--color-text-accent) !important;
    font-weight: var(--font-weight-semibold) !important;
  }
  .ds-calendar .react-datepicker__aria-live { position: absolute; clip: rect(0 0 0 0); }
`;
