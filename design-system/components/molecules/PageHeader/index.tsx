import React, { Children, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import styled from 'styled-components';
import { IconArrowLeft } from 'design-system/icons/outlined';
import { IconSidebar } from 'design-system/icons/outlined';
import { IconSparklesTwo2 } from 'design-system/icons/filled';
import { Tooltip } from '../../atoms/Tooltip';
import { Skeleton } from '../../atoms/Skeleton';
import { TruncationTooltip } from '../../utilities/TruncationTooltip';

export interface PageHeaderProps {
  /** The page or record name. 16px bold, one line; cut-off titles show a tooltip. */
  title?: ReactNode;
  /** Shows a Skeleton instead of the title while the record loads. */
  loading?: boolean;
  /** Left square (60×60, bordered): the app's menu toggle. */
  leading?: ReactNode;
  /** Shows a back button before the title. */
  onBack?: () => void;
  /** @default 'Back' */
  backLabel?: string;
  /** After the title, behind a divider: DS Tabs for the page's views. */
  tabs?: ReactNode;
  /** After the tabs, behind a divider: the saved-view dropdown (DS Select, size sm, with an icon) or, on detail pages, the status badge. */
  view?: ReactNode;
  /** Right side, first group: icon buttons (filters, columns, more). */
  tools?: ReactNode;
  /** Right side, behind a divider: tertiary (ghost), secondary, then the main action. Text only: no icons in these buttons. */
  actions?: ReactNode;
  /** Far right, right after the actions: the assistant (Nova). */
  trailing?: ReactNode;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
}

const Bar = styled.header`
  box-sizing: border-box;
  display: flex;
  align-items: stretch;
  width: 100%;
  min-width: 0;
  height: 60px;
  flex-shrink: 0;
  background-color: var(--color-background-base);
  border-bottom: 1px solid var(--color-border-neutral-base);
  color: var(--color-text-default);
`;

const Leading = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 60px;
  border-right: 1px solid var(--color-border-neutral-base);
`;

const Main = styled.div`
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: var(--space-md);
  min-width: 0;
  padding: 0 var(--space-md);
  /* On narrow screens the left side gives way (tabs and view clip) instead
     of running under the actions. */
  overflow: hidden;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  /* The title always keeps some room; past that it truncates (with a tooltip). */
  min-width: 96px;
  flex: 0 1 auto;
`;

const Title = styled.h1`
  margin: 0;
  min-width: 0;
  font-size: var(--text-font-size-md);
  line-height: var(--text-line-height-md);
  font-weight: var(--font-weight-bold);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

/** 24px vertical hairline between groups (Figma divider). */
const Divider = styled.span`
  flex-shrink: 0;
  width: 1px;
  height: 24px;
  background-color: var(--color-border-neutral-base);
`;

const Group = styled.div<{ $stretch?: boolean }>`
  display: flex;
  align-items: ${({ $stretch }: { $stretch?: boolean }) =>
    $stretch ? 'stretch' : 'center'};
  align-self: stretch;
  gap: var(--space-xs);
  flex-shrink: 0;

  /* Tabs fill the bar: the active underline sits on the header's bottom
     border, and the tab list drops its own baseline. */
  ${({ $stretch }: { $stretch?: boolean }) =>
    $stretch
      ? `
    & > * { display: flex; align-items: stretch; }
    && [role='tablist'] { height: 100%; box-shadow: none; align-items: stretch; --tab-height: 100%; }
    && [role='tab'] { height: 100%; }
  `
      : ''}
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-left: auto;
  flex-shrink: 0;
  padding-right: var(--space-md);
`;

const has = (n: ReactNode) => Children.toArray(n).length > 0;

/**
 * The header's own icon button: sidebar toggle and back look the same as the
 * app's sidebar button. A bare 20px icon in subtle gray; on hover a soft gray
 * square (radius 4) and a darker icon. 32px, with a tooltip.
 */
const HeaderButton = styled.button`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--control-height-md);
  height: var(--control-height-md);
  border-radius: var(--radius-2xs);
  color: var(--color-icon-subtle);
  cursor: pointer;
  transition: background-color var(--motion-duration-fast)
      var(--motion-ease-standard),
    color var(--motion-duration-fast) var(--motion-ease-standard);

  & > svg {
    width: var(--size-sm);
    height: var(--size-sm);
  }

  &:hover {
    background-color: var(--color-surface-neutral-soft-hover);
    color: var(--color-icon-default);
  }

  &:focus-visible {
    box-shadow: var(--control-ring-focus);
  }
`;

export interface PageHeaderButtonProps {
  onClick: () => void;
  /** Accessible name and tooltip ("Hide sidebar", "Back"). */
  label: string;
  'data-testid'?: string;
}

/**
 * Nova (the assistant) button: 32px, radius 8, the Nova gradient from Figma
 * (magenta to cyan with a violet wash and a cyan-to-blue edge), white
 * sparkles. Brand surface, so it is the one place a gradient is allowed.
 */
const NovaSurface = styled.button`
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--control-height-md);
  height: var(--control-height-md);
  border-radius: var(--radius-xs);
  border: 1px solid transparent;
  color: var(--color-text-keep-white);
  cursor: pointer;
  background: linear-gradient(
        160deg,
        rgb(42 0 255 / 60%) 0%,
        rgb(42 0 255 / 0%) 70%
      )
      padding-box,
    linear-gradient(45deg, #ff28a9 0%, #00d4ff 100%) padding-box,
    linear-gradient(135deg, #00e8f5 0%, #2956e8 100%) border-box;
  transition: filter var(--motion-duration-fast) var(--motion-ease-standard),
    box-shadow var(--motion-duration-fast) var(--motion-ease-standard);

  & > svg {
    width: var(--size-xs);
    height: var(--size-xs);
  }

  &:hover {
    filter: brightness(1.08) saturate(1.1);
  }

  &:focus-visible {
    box-shadow: var(--control-ring-focus);
  }
`;

/** The Nova assistant button for the `trailing` slot. */
export const PageHeaderNovaButton = ({
  onClick,
  label,
  'data-testid': testId,
}: PageHeaderButtonProps) => (
  <Tooltip content={label} side="bottom">
    <NovaSurface
      type="button"
      aria-label={label}
      onClick={onClick}
      data-testid={testId}
    >
      <IconSparklesTwo2 aria-hidden />
    </NovaSurface>
  </Tooltip>
);

/** Sidebar toggle for the `leading` square, styled like the back button. */
export const PageHeaderSidebarToggle = ({
  onClick,
  label,
  'data-testid': testId,
}: PageHeaderButtonProps) => (
  <Tooltip content={label} side="bottom">
    <HeaderButton
      type="button"
      aria-label={label}
      onClick={onClick}
      data-testid={testId}
    >
      <IconSidebar aria-hidden />
    </HeaderButton>
  </Tooltip>
);

/**
 * Page header (Figma navigation-top 2.0): a 60px bar on top of every page.
 * Left: menu toggle square, back square (both with a right border), title (18 bold, truncates with a tooltip,
 * Skeleton while loading), then the page's Tabs and a view dropdown, each
 * behind a divider. Right: icon tools, then the actions (secondary, then the
 * one main action), then the assistant, each group behind a divider.
 * Dividers only show between groups that are there.
 *
 * @example
 * <PageHeader
 *   leading={<MenuToggleButton />}
 *   title="Work Orders"
 *   tabs={<Tabs.Root …/>}
 *   actions={<Button leadingIcon={<IconPlus />}>Create work order</Button>}
 * />
 */
export const PageHeader = ({
  title,
  loading = false,
  leading,
  onBack,
  backLabel = 'Back',
  tabs,
  view,
  tools,
  actions,
  trailing,
  'data-testid': testId,
  className,
  style,
}: PageHeaderProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  return (
    <Bar className={className} style={style} data-testid={testId}>
      {has(leading) ? <Leading>{leading}</Leading> : null}
      {onBack ? (
        // Its own square with a right border, like the sidebar toggle.
        <Leading>
          <Tooltip content={backLabel} side="bottom">
            <HeaderButton
              type="button"
              aria-label={backLabel}
              onClick={onBack}
              data-testid={testId ? `${testId}-back` : undefined}
            >
              <IconArrowLeft aria-hidden />
            </HeaderButton>
          </Tooltip>
        </Leading>
      ) : null}
      <Main>
        <TitleRow>
          {loading || !title ? (
            <Skeleton width={160} height={20} />
          ) : (
            <TruncationTooltip content={title} textRef={titleRef}>
              <Title
                ref={titleRef}
                tabIndex={-1}
                data-testid={testId ? `${testId}-title` : undefined}
              >
                {title}
              </Title>
            </TruncationTooltip>
          )}
        </TitleRow>
        {has(tabs) ? (
          <>
            <Divider aria-hidden />
            <Group $stretch>{tabs}</Group>
          </>
        ) : null}
        {has(view) ? (
          <>
            <Divider aria-hidden />
            <Group>{view}</Group>
          </>
        ) : null}
      </Main>
      {has(tools) || has(actions) || has(trailing) ? (
        <Right>
          {has(tools) ? <Group>{tools}</Group> : null}
          {has(tools) && has(actions) ? <Divider aria-hidden /> : null}
          {has(actions) ? <Group>{actions}</Group> : null}
          {has(trailing) ? <Group>{trailing}</Group> : null}
        </Right>
      ) : null}
    </Bar>
  );
};

export default PageHeader;
