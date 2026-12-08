import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Dialog as DialogPrimitive } from 'radix-ui';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { Button, IconButton } from '../../atoms/Button';
import { IconArrowLeft } from 'design-system/icons/outlined';
import { IconArrowRight } from 'design-system/icons/outlined';
import { Accordion } from '../Accordion';
import type { AccordionItemProps } from '../Accordion';
import {
  DescriptionInner,
  DescriptionText,
  DescriptionToggle,
  DetailHeaderRoot,
  ScrollTop,
  StatusCell,
  TopBar,
  Bar,
  BarTitle,
  Overline,
  Rule,
  PagerBar,
  PagerGroup,
  RowActions,
  PropertiesRoot,
  PropertyLabel,
  PropertyRow,
  PropertyValue,
  SectionsRoot,
  TabsSlot,
  TitleText,
} from './styled';

export interface DrawerDetailHeaderProps {
  /** Name of the record (also the dialog's accessible name). */
  title: ReactNode;
  /**
   * Small record id ("WO 234"). When set, it takes the bar's left side and the
   * `title` moves under the bar, above the description.
   */
  overline?: ReactNode;
  /** Text under the title; it scrolls away with the content (the tabs stay). */
  description?: ReactNode;
  /** Status, in the bar before the actions (a Badge or StatusBadge). */
  badge?: ReactNode;
  /** Right of the bar: icon buttons (QR, edit). */
  actions?: ReactNode;
  /** Right of the bar, after the actions: the "More" submenu button. */
  moreAction?: ReactNode;
  /** Top bar, left: "View full size". */
  endActions?: ReactNode;
  /** A `Tabs.List` shown under the description (use `divider={false}`). */
  tabs?: ReactNode;
  /** @default 'Close' */
  closeLabel?: string;
  /** @default 'Show more' */
  showMoreLabel?: string;
  /** @default 'Show less' */
  showLessLabel?: string;
  'data-testid'?: string;
}

/** Description clamped to 3 lines; a "Show more" / "Show less" button appears only when it is longer. */
const ExpandableText = ({
  children,
  moreLabel,
  lessLabel,
}: {
  children: ReactNode;
  moreLabel: string;
  lessLabel: string;
}) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      // Only measurable while clamped; once open, keep the last answer.
      if (!expanded) setOverflowing(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [children, expanded]);

  return (
    <>
      <DescriptionText ref={ref} $clamped={!expanded}>
        {children}
      </DescriptionText>
      {(overflowing || expanded) && (
        <DescriptionToggle>
          <Button
            variant="ghost"
            intent="base"
            size="sm"
            aria-expanded={expanded}
            onClick={() => setExpanded((e) => !e)}
          >
            {expanded ? lessLabel : moreLabel}
          </Button>
        </DescriptionToggle>
      )}
    </>
  );
};

/**
 * Header of a record's drawer. A tinted top bar holds "View full size" (`endActions`)
 * on the left and the close on the right; under it a bar with the title (or the
 * `overline` id), the `badge` (status), a line and the `actions` / `moreAction`;
 * then the `description`; the tabs go underneath. Use it in place of
 * `Drawer.Header` when the drawer shows a record with sections.
 */
export const DetailHeader = ({
  title,
  overline,
  description,
  badge,
  actions,
  moreAction,
  endActions,
  tabs,
  closeLabel = 'Close',
  showMoreLabel = 'Show more',
  showLessLabel = 'Show less',
  'data-testid': testId,
}: DrawerDetailHeaderProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const hasActions = Boolean(actions || moreAction);

  // The title / description and the tabs live at the top of the body: the text
  // scrolls away with the content and the tabs stay (sticky) under the bar.
  useLayoutEffect(() => {
    const body =
      rootRef.current?.parentElement?.querySelector<HTMLElement>(
        '[data-dialog-body]',
      );
    if (!body) return undefined;
    const el = document.createElement('div');
    el.style.display = 'contents';
    body.insertBefore(el, body.firstChild);
    setHost(el);
    return () => {
      el.remove();
      setHost(null);
    };
  }, []);

  const titleNode = (
    <DialogPrimitive.Title asChild>
      {overline ? <TitleText>{title}</TitleText> : <BarTitle>{title}</BarTitle>}
    </DialogPrimitive.Title>
  );
  const hasText = Boolean(description || overline);

  return (
    <>
      <DetailHeaderRoot
        data-testid={testId}
        ref={rootRef}
        $line={!tabs && !hasText}
      >
        <TopBar>
          <span>{endActions}</span>
          <DialogPrimitive.Close asChild>
            <IconButton
              variant="ghost"
              intent="neutral"
              aria-label={closeLabel}
              icon={<IconCrossSmall />}
              tooltip={false}
              data-testid={testId ? `${testId}-close` : undefined}
            />
          </DialogPrimitive.Close>
        </TopBar>
        <Bar>
          {overline ? <Overline>{overline}</Overline> : titleNode}
          {badge && <StatusCell>{badge}</StatusCell>}
          {badge && hasActions && <Rule />}
          {hasActions && (
            <RowActions>
              {actions}
              {moreAction}
            </RowActions>
          )}
        </Bar>
      </DetailHeaderRoot>
      {host &&
        createPortal(
          <ScrollTop>
            {hasText && (
              <DescriptionInner>
                {overline && titleNode}
                {description && (
                  <ExpandableText
                    moreLabel={showMoreLabel}
                    lessLabel={showLessLabel}
                  >
                    {description}
                  </ExpandableText>
                )}
              </DescriptionInner>
            )}
            {tabs && <TabsSlot>{tabs}</TabsSlot>}
          </ScrollTop>,
          host,
        )}
    </>
  );
};

/** Collapsible sections of the body. Several can be open at once. */
export const Sections = ({
  defaultValue,
  value,
  onValueChange,
  children,
  'data-testid': testId,
}: {
  /** Values of the sections open at first. */
  defaultValue?: string[];
  /** Open sections, when the parent controls them (to open one from a tab). */
  value?: string[];
  onValueChange?: (value: string[]) => void;
  children?: ReactNode;
  'data-testid'?: string;
}) => (
  <SectionsRoot
    type="multiple"
    size="xl"
    defaultValue={defaultValue}
    value={value}
    onValueChange={onValueChange}
    data-testid={testId}
  >
    {children}
  </SectionsRoot>
);

/**
 * Tells which section is at the top of the body while it scrolls, so the tabs
 * can follow. `onActive` gets the section's `value`. Returns `pause`: call it
 * right before a programmatic scroll (a tab click) so the smooth scroll does not
 * flicker through the sections in between.
 */
export const useSectionSpy = (onActive: (value: string) => void) => {
  const callback = useRef(onActive);
  callback.current = onActive;
  const paused = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    // Scroll does not bubble: listen in the capture phase on the document.
    const onScroll = (event: Event) => {
      const body = event.target;
      if (paused.current || !(body instanceof HTMLElement)) return;
      if (!body.hasAttribute('data-dialog-body')) return;
      const sections = [
        ...body.querySelectorAll<HTMLElement>('[data-drawer-section]'),
      ];
      if (sections.length === 0) return;
      // The line under the sticky tabs.
      const line = body.getBoundingClientRect().top + 49;
      const atBottom =
        body.scrollTop + body.clientHeight >= body.scrollHeight - 2;
      let current = sections[0];
      sections.forEach((el) => {
        if (el.getBoundingClientRect().top <= line) current = el;
      });
      if (atBottom) current = sections[sections.length - 1];
      const value = current.dataset.drawerSection;
      if (value) callback.current(value);
    };
    document.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('scroll', onScroll, true);
      clearTimeout(timer.current);
    };
  }, []);

  return () => {
    paused.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      paused.current = false;
    }, 900);
  };
};

/**
 * Scrolls the body to a section (by its `value`), under the sticky tabs. Open
 * the section first if it is closed (controlled `Sections`).
 */
export const scrollToSection = (value: string) => {
  const el = document.querySelector<HTMLElement>(
    `[data-drawer-section="${CSS.escape(value)}"]`,
  );
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/**
 * One section: a title row with a chevron; the content opens under it.
 *
 * Header extras (`badge`, `actions`): the "Add" button always lives in the header,
 * so the empty state inside has no button of its own; show the count badge only
 * when it is above 0.
 */
export const Section = (props: AccordionItemProps) => (
  <Accordion.Item data-drawer-section={props.value} {...props} />
);

export interface DrawerPropertyItem {
  label: ReactNode;
  value: ReactNode;
}

/** Label / value rows with a line between them (Details, Specs…). */
export const Properties = ({
  items,
  'data-testid': testId,
}: {
  items: DrawerPropertyItem[];
  'data-testid'?: string;
}) => (
  <PropertiesRoot data-testid={testId}>
    {items.map((item, i) => (
      <PropertyRow key={i}>
        <PropertyLabel>{item.label}</PropertyLabel>
        <PropertyValue>{item.value}</PropertyValue>
      </PropertyRow>
    ))}
  </PropertiesRoot>
);

export interface DrawerPagerProps {
  onPrevious?: () => void;
  onNext?: () => void;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
  /** @default 'Previous' */
  previousLabel?: string;
  /** @default 'Next' */
  nextLabel?: string;
  /**
   * Buttons on the right (status, "Start timer"…). When set, Previous | Next
   * group on the left with a line between them.
   */
  actions?: ReactNode;
  'data-testid'?: string;
}

/**
 * Fixed bottom bar to move through the records of a list without closing the
 * drawer: Previous (ghost) on the left and Next (ghost) on the right, or both
 * on the left and the record's own `actions` on the right.
 */
export const Pager = ({
  onPrevious,
  onNext,
  previousDisabled,
  nextDisabled,
  previousLabel = 'Previous',
  nextLabel = 'Next',
  actions,
  'data-testid': testId,
}: DrawerPagerProps) => {
  const previous = (
    <Button
      variant="ghost"
      intent="neutral"
      leadingIcon={<IconArrowLeft />}
      onClick={onPrevious}
      disabled={previousDisabled}
      data-testid={testId ? `${testId}-previous` : undefined}
    >
      {previousLabel}
    </Button>
  );
  const next = (
    <Button
      variant="ghost"
      intent="neutral"
      trailingIcon={<IconArrowRight />}
      onClick={onNext}
      disabled={nextDisabled}
      data-testid={testId ? `${testId}-next` : undefined}
    >
      {nextLabel}
    </Button>
  );
  if (!actions)
    return (
      <PagerBar data-testid={testId} start={previous}>
        {next}
      </PagerBar>
    );
  return (
    <PagerBar
      data-testid={testId}
      start={
        <PagerGroup>
          {previous}
          <Rule />
          {next}
        </PagerGroup>
      }
    >
      <PagerGroup>{actions}</PagerGroup>
    </PagerBar>
  );
};
