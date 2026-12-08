import React, { useRef } from 'react';
import type { ReactNode } from 'react';
import { IconDotGrid1x3Horizontal } from 'design-system/icons/outlined';
import { AvatarStack } from '../../atoms/Avatar';
import { ThumbnailStack } from '../../atoms/Thumbnail';
import type { ThumbnailItem, ThumbnailSize } from '../../atoms/Thumbnail';
import type { AvatarSize, AvatarStackItem } from '../../atoms/Avatar';
import { Badge } from '../../atoms/Badge';
import { PriorityFlag } from '../../molecules/StatusBadge/PriorityFlag';
import type { PriorityFlagProps } from '../../molecules/StatusBadge/PriorityFlag';
import type { BadgeIntent } from '../../atoms/Badge/types';
import { IconButton } from '../../atoms/Button';
import { Tooltip } from '../../atoms/Tooltip';
import { Dropdown } from '../../molecules/Dropdown';
import { TruncationTooltip } from '../../utilities/TruncationTooltip';
import { DEFAULT_VISIBLE_TAGS } from './constants';
import { IconRow } from './styled';

const ellipsis = {
  display: 'block',
  minWidth: 0,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
} as const;

/** "—" for a value that is not there. */
export const EmptyValue = () => (
  <span
    style={{ color: 'var(--color-text-soft)' }}
    aria-label="No value"
    role="img"
  >
    —
  </span>
);

/** One line of text. When it is cut off with an ellipsis the tooltip shows all of it. */
export const TextCell = ({
  children,
  muted = false,
  'data-testid': testId,
}: {
  children: ReactNode;
  muted?: boolean;
  'data-testid'?: string;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <TruncationTooltip content={children} textRef={ref}>
      <span
        ref={ref}
        style={{
          ...ellipsis,
          color: muted ? 'var(--color-text-muted)' : undefined,
        }}
        data-testid={testId}
        tabIndex={-1}
      >
        {children}
      </span>
    </TruncationTooltip>
  );
};

/** A name or title with a muted second line (an id, a location, a date). Both lines truncate with a tooltip. */
export const TwoLineCell = ({
  primary,
  secondary,
  'data-testid': testId,
}: {
  primary: ReactNode;
  secondary?: ReactNode;
  'data-testid'?: string;
}) => {
  const aRef = useRef<HTMLSpanElement>(null);
  const bRef = useRef<HTMLSpanElement>(null);
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}
      data-testid={testId}
    >
      <TruncationTooltip content={primary} textRef={aRef}>
        <span ref={aRef} style={ellipsis} tabIndex={-1}>
          {primary}
        </span>
      </TruncationTooltip>
      {secondary ? (
        <TruncationTooltip content={secondary} textRef={bRef}>
          <span
            ref={bRef}
            style={{
              ...ellipsis,
              fontSize: 'var(--text-font-size-xs)',
              lineHeight: 'var(--text-line-height-xs)',
              color: 'var(--color-text-muted)',
            }}
            tabIndex={-1}
          >
            {secondary}
          </span>
        </TruncationTooltip>
      ) : null}
    </div>
  );
};

/** Numbers and amounts: aligned at the right with equal-width digits. Put `align: 'end'` on the column. */
export const NumberCell = ({ children }: { children: ReactNode }) => (
  <span style={{ fontVariantNumeric: 'tabular-nums' }}>{children}</span>
);

export interface TagItem {
  id: string;
  label: string;
  intent?: BadgeIntent;
  icon?: ReactNode;
}

export interface TagListCellProps {
  items: TagItem[];
  /**
   * `badge` soft colored · `tag` outlined neutral · `chip` rounded with an icon
   * or initial at the left. @default 'badge'
   */
  variant?: 'badge' | 'tag' | 'chip';
  /** Shown before "+N". 1 or 2 fits a column; @default 2 */
  max?: number;
  /** Widest a single label gets before it ends in an ellipsis. @default 120 */
  maxLabelWidth?: number;
  size?: 'xs' | 'sm';
  'data-testid'?: string;
}

/** One badge, tag or chip. A label that does not fit ends in an ellipsis and shows a tooltip. */
const TagItemView = ({
  item,
  variant,
  maxLabelWidth,
  size,
}: {
  item: TagItem;
  variant: NonNullable<TagListCellProps['variant']>;
  maxLabelWidth: number;
  size: 'xs' | 'sm';
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const badgeVariant =
    variant === 'badge' ? 'soft' : variant === 'tag' ? 'outline' : 'surface';
  const intent = variant === 'badge' ? item.intent ?? 'neutral' : 'neutral';
  return (
    <TruncationTooltip content={item.label} textRef={ref}>
      <Badge
        variant={badgeVariant}
        intent={intent}
        size={size}
        leadingIcon={item.icon}
        style={{
          maxWidth: maxLabelWidth,
          flexShrink: 1,
          minWidth: 0,
          ...(variant === 'chip' ? { borderRadius: 9999 } : {}),
        }}
        tabIndex={0}
      >
        <span ref={ref} style={ellipsis}>
          {item.label}
        </span>
      </Badge>
    </TruncationTooltip>
  );
};

/**
 * A cell with badges, tags or chips. Shows `max` (1 or 2) and a "+N" badge for
 * the rest; the "+N" tooltip lists the hidden ones, so a long list never
 * widens the row. Each label also truncates with its own tooltip.
 */
export const TagListCell = ({
  items,
  variant = 'badge',
  max = DEFAULT_VISIBLE_TAGS,
  maxLabelWidth = 120,
  size = 'sm',
  'data-testid': testId,
}: TagListCellProps) => {
  if (items.length === 0) {
    return (
      <span data-testid={testId}>
        <EmptyValue />
      </span>
    );
  }
  const shown = items.slice(0, max);
  const hidden = items.slice(max);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-2xs)',
        minWidth: 0,
      }}
      data-testid={testId}
    >
      {shown.map((item) => (
        <TagItemView
          key={item.id}
          item={item}
          variant={variant}
          maxLabelWidth={maxLabelWidth}
          size={size}
        />
      ))}
      {hidden.length > 0 ? (
        <Tooltip
          content={
            <span
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                textAlign: 'left',
              }}
            >
              {hidden.map((h) => (
                <span key={h.id}>{h.label}</span>
              ))}
            </span>
          }
        >
          <Badge
            variant="soft"
            intent="neutral"
            size={size}
            style={{ flexShrink: 0 }}
            tabIndex={0}
            aria-label={`${hidden.length} more: ${hidden
              .map((h) => h.label)
              .join(', ')}`}
            data-testid={testId ? `${testId}-more` : undefined}
          >
            +{hidden.length}
          </Badge>
        </Tooltip>
      ) : null}
    </div>
  );
};

export interface RowAction {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  /** Red, for delete-type actions (put it last). */
  destructive?: boolean;
  /** Overrides the item's `data-testid` (default: `<cell testid>-<id>`). */
  testId?: string;
  disabled?: boolean;
}

/**
 * The last, pinned column: a "···" button that opens the row's menu (the DS
 * Dropdown). Clicks in it never count as a row click.
 */
export const ActionsCell = ({
  actions,
  label = 'Row actions',
  'data-testid': testId,
}: {
  actions: RowAction[];
  label?: string;
  'data-testid'?: string;
}) => {
  if (actions.length === 0) return null;
  return (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <IconButton
          variant="ghost"
          intent="neutral"
          size="sm"
          icon={<IconDotGrid1x3Horizontal />}
          aria-label={label}
          tooltip={false}
          data-testid={testId}
          data-row-click="ignore"
        />
      </Dropdown.Trigger>
      <Dropdown.Content align="end" minWidth={160}>
        {actions.map((a, i) => {
          const needsSeparator =
            a.destructive && i > 0 && !actions[i - 1].destructive;
          return (
            <React.Fragment key={a.id}>
              {needsSeparator ? <Dropdown.Separator /> : null}
              <Dropdown.Item
                leadingIcon={a.icon}
                variant={a.destructive ? 'destructive' : 'default'}
                disabled={a.disabled}
                onSelect={a.onSelect}
                data-testid={
                  a.testId ?? (testId ? `${testId}-${a.id}` : undefined)
                }
              >
                {a.label}
              </Dropdown.Item>
            </React.Fragment>
          );
        })}
      </Dropdown.Content>
    </Dropdown.Root>
  );
};

export interface PeopleCellProps {
  people: AvatarStackItem[];
  /** Avatars shown (overlapped) before "+N". @default 3 */
  max?: number;
  /** Table avatars are SM (28px). @default 'sm' */
  size?: AvatarSize;
  'data-testid'?: string;
}

/**
 * People (assignees, a team): their photo or initials as avatars, 3 overlapped
 * and then a "+N". Each avatar has a tooltip with the name and "+N" lists the
 * rest. One person shows as a single avatar with the name in its tooltip.
 */
export const PeopleCell = ({
  people,
  max = 3,
  size = 'sm',
  'data-testid': testId,
}: PeopleCellProps) => {
  if (people.length === 0) {
    return (
      <span data-testid={testId}>
        <EmptyValue />
      </span>
    );
  }
  return (
    <AvatarStack items={people} max={max} size={size} data-testid={testId} />
  );
};

export interface ImageCellProps {
  images: ThumbnailItem[];
  /** Thumbnails shown before "+N". @default 2 */
  max?: number;
  /** Same as avatars in tables: SM (28px). @default 'sm' */
  size?: ThumbnailSize;
  'data-testid'?: string;
}

/**
 * Images (an asset's photos): 2 square thumbnails, then "+N". Hovering shows
 * them larger (180px at most). No images shows one empty thumbnail with a gray
 * icon.
 */
export const ImageCell = ({
  images,
  max = 2,
  size = 'sm',
  'data-testid': testId,
}: ImageCellProps) => (
  <ThumbnailStack items={images} max={max} size={size} data-testid={testId} />
);

export interface IconCellItem {
  id: string;
  /** The icon (a Central icon or any svg). It is capped at 18px. */
  icon: ReactNode;
  /** Names the icon for screen readers and shows as its tooltip. */
  label: string;
}

export interface IconCellProps {
  icons: IconCellItem[];
  'data-testid'?: string;
}

/**
 * Status icons in a row (overdue, recurring, …). Each is 18px at most, with its
 * label as a tooltip. Color them with the icon color tokens.
 */
export const IconCell = ({ icons, 'data-testid': testId }: IconCellProps) => {
  if (icons.length === 0) {
    return (
      <span data-testid={testId}>
        <EmptyValue />
      </span>
    );
  }
  return (
    <IconRow data-testid={testId}>
      {icons.map((i) => (
        <Tooltip key={i.id} content={i.label}>
          <span role="img" aria-label={i.label} tabIndex={0}>
            {i.icon}
          </span>
        </Tooltip>
      ))}
    </IconRow>
  );
};

export type PriorityCellProps = PriorityFlagProps;

/** Priority in a table: the 20px colored flag and its label (never a Badge). */
export const PriorityCell = (props: PriorityCellProps) => (
  <PriorityFlag {...props} />
);
