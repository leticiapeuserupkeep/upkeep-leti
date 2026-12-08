import React, { useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { IconChevronTopSmall } from 'design-system/icons/outlined';
import { IconChevronGrabberVertical } from 'design-system/icons/outlined';
import { Tooltip } from '../../atoms/Tooltip';
import { Dropdown } from '../Dropdown';
import {
  AccountButton,
  AccountChevron,
  AccountDetail,
  AccountMini,
  AccountName,
  AccountSlot,
  AccountText,
  Footer,
  Group,
  GroupHeader,
  GroupIcon,
  GroupTitle,
  Header,
  List,
  Root,
  Ring,
  Row,
  RowLabel,
  Scroll,
  SetupButton,
  SetupMini,
  SetupSlot,
  Toggle,
  Trailing,
} from './styled';
import type {
  SideNavItem,
  SideNavLabels,
  SideNavProps,
  SideNavAccount,
  SideNavSection,
  SideNavSetup,
} from './types';

const DEFAULT_LABELS: Required<SideNavLabels> = {
  nav: 'Main',
  toggle: (title) => `Toggle ${title}`,
};

const AccountEntry = ({
  account,
  minimized,
}: {
  account: SideNavAccount;
  minimized: boolean;
}) => {
  const common = {
    type: 'button' as const,
    'aria-haspopup': 'menu' as const,
    'aria-expanded': account.open ?? false,
    onClick: account.onClick,
    'data-testid': account['data-testid'],
  };
  return (
    <AccountSlot $minimized={minimized}>
      {minimized ? (
        <Tooltip content={account.name} side="right">
          <AccountMini {...common} aria-label={account.name}>
            {account.avatar}
          </AccountMini>
        </Tooltip>
      ) : (
        <AccountButton {...common}>
          {account.avatar}
          <AccountText>
            <AccountName>{account.name}</AccountName>
            {account.detail ? (
              <AccountDetail>{account.detail}</AccountDetail>
            ) : null}
          </AccountText>
          <AccountChevron>
            <IconChevronGrabberVertical aria-hidden />
          </AccountChevron>
        </AccountButton>
      )}
    </AccountSlot>
  );
};

const RADIUS = 10;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** 24px progress ring. */
const ProgressRing = ({ progress = 0 }: { progress?: number }) => {
  const pct = Math.min(100, Math.max(0, progress));
  return (
    <Ring viewBox="0 0 24 24" aria-hidden>
      <circle className="track" cx="12" cy="12" r={RADIUS} />
      <circle
        className="bar"
        cx="12"
        cy="12"
        r={RADIUS}
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - pct / 100)}
      />
    </Ring>
  );
};

const SetupEntry = ({
  setup,
  minimized,
}: {
  setup: SideNavSetup;
  minimized: boolean;
}) => {
  const common = {
    type: 'button' as const,
    'aria-current': setup.current ? ('page' as const) : undefined,
    onClick: setup.onClick,
    'data-testid': setup['data-testid'],
  };
  return (
    <SetupSlot $minimized={minimized}>
      {minimized ? (
        <Tooltip content={setup.label} side="right">
          <SetupMini {...common} aria-label={setup.label}>
            <ProgressRing progress={setup.progress} />
          </SetupMini>
        </Tooltip>
      ) : (
        <SetupButton {...common}>
          {setup.label}
          <ProgressRing progress={setup.progress} />
        </SetupButton>
      )}
    </SetupSlot>
  );
};

/**
 * Minimized: one icon per group. Hovering (or focusing and pressing Enter) it
 * opens a floating menu to the right with the group's pages, so people can go
 * to another section without opening the sidebar.
 */
const GroupFlyout = ({
  section,
  current,
  value,
  onValueChange,
  testId,
}: {
  section: SideNavSection;
  current: boolean;
  value?: string;
  onValueChange?: (key: string) => void;
  testId?: string;
}) => {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  // A short grace so the pointer can cross the gap into the menu.
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 120);
  };
  return (
    <Dropdown.Root open={open} onOpenChange={setOpen} modal={false}>
      <Dropdown.Trigger asChild>
        <GroupIcon
          as="button"
          type="button"
          aria-label={section.title}
          aria-current={current ? 'page' : undefined}
          data-testid={testId}
          onPointerEnter={show}
          onPointerLeave={hide}
        >
          {section.icon}
        </GroupIcon>
      </Dropdown.Trigger>
      <Dropdown.Content
        side="right"
        align="start"
        sideOffset={8}
        minWidth={200}
        onPointerEnter={show}
        onPointerLeave={hide}
        data-testid={testId ? `${testId}-menu` : undefined}
      >
        <Dropdown.Label>{section.title}</Dropdown.Label>
        {section.items.map((item) => (
          <Dropdown.Item
            key={item.key}
            leadingIcon={item.icon}
            disabled={item.disabled}
            aria-current={item.key === value ? 'page' : undefined}
            onSelect={() => onValueChange?.(item.key)}
            data-testid={
              item['data-testid'] ??
              (testId ? `${testId}-item-${item.key}` : undefined)
            }
          >
            {item.label}
          </Dropdown.Item>
        ))}
      </Dropdown.Content>
    </Dropdown.Root>
  );
};

/**
 * The app's side navigation (Figma navigation-side 2.0): a header with the
 * logo and the notification / avatar controls, groups of pages with a
 * collapsible title, and a footer with the modules button and help / settings.
 * `minimized` keeps one icon per group in a 56px column.
 *
 * It only draws: which page is current and where each link goes stay with the
 * screen (pass a router `linkComponent` for `href` rows).
 *
 * @example
 * <SideNav
 *   logo={<Logo />}
 *   trailing={<><IconButton aria-label="Notifications" … /><Avatar … /></>}
 *   sections={sections}
 *   value="work-orders"
 *   onValueChange={go}
 * />
 */
export const SideNav = ({
  sections,
  value,
  onValueChange,
  minimized = false,
  logo,
  trailing,
  account,
  setup,
  footer,
  defaultCollapsed = [],
  linkComponent,
  labels: labelsProp,
  className,
  'data-testid': testId,
}: SideNavProps) => {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [collapsed, setCollapsed] = useState<string[]>(defaultCollapsed);
  const id = (suffix: string) => (testId ? `${testId}-${suffix}` : undefined);

  const flip = (key: string) =>
    setCollapsed((c) =>
      c.includes(key) ? c.filter((k) => k !== key) : [...c, key],
    );

  const rowProps = (item: SideNavItem) => {
    const current = item.key === value;
    return {
      as: item.href ? linkComponent ?? 'a' : 'button',
      ...(item.href ? { href: item.href, to: item.href } : { type: 'button' }),
      'aria-current': current ? ('page' as const) : undefined,
      'aria-disabled': item.disabled || undefined,
      'data-testid': item['data-testid'] ?? id(`item-${item.key}`),
      onClick: (e: MouseEvent) => {
        if (item.disabled) {
          e.preventDefault();
          return;
        }
        onValueChange?.(item.key);
      },
    };
  };

  return (
    <Root
      $minimized={minimized}
      aria-label={labels.nav}
      className={className}
      data-testid={testId}
    >
      <Header $minimized={minimized}>
        {minimized ? null : logo}
        {trailing ? (
          <Trailing $minimized={minimized}>{trailing}</Trailing>
        ) : null}
      </Header>

      {account ? (
        <AccountEntry account={account} minimized={minimized} />
      ) : null}

      {setup ? <SetupEntry setup={setup} minimized={minimized} /> : null}

      <Scroll>
        {sections.map((section) => {
          const open = !collapsed.includes(section.key);
          const hasCurrent = section.items.some((i) => i.key === value);

          if (minimized) {
            return (
              <GroupFlyout
                key={section.key}
                section={section}
                current={hasCurrent}
                value={value}
                onValueChange={onValueChange}
                testId={id(`group-${section.key}`)}
              />
            );
          }

          return (
            <Group key={section.key} data-testid={id(`section-${section.key}`)}>
              <GroupHeader>
                <GroupTitle>{section.title}</GroupTitle>
                <Toggle
                  type="button"
                  aria-expanded={open}
                  aria-label={labels.toggle(section.title)}
                  onClick={() => flip(section.key)}
                  data-testid={id(`toggle-${section.key}`)}
                >
                  <IconChevronTopSmall aria-hidden />
                </Toggle>
              </GroupHeader>
              {open ? (
                <List>
                  {section.items.map((item) => (
                    <li key={item.key}>
                      <Row {...(rowProps(item) as object)}>
                        {item.icon}
                        <RowLabel>{item.label}</RowLabel>
                      </Row>
                    </li>
                  ))}
                </List>
              ) : null}
            </Group>
          );
        })}
      </Scroll>

      {footer ? <Footer $minimized={minimized}>{footer}</Footer> : null}
    </Root>
  );
};

export type {
  SideNavItem,
  SideNavLabels,
  SideNavProps,
  SideNavSection,
} from './types';
export default SideNav;
