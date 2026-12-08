import React, { forwardRef, useEffect, useState } from 'react';
import { Tooltip } from '../Tooltip';
import { IconUser } from 'design-system/icons/outlined';
import {
  AVATAR_SIZE,
  DEFAULT_STACK_MAX,
  getAvatarColor,
  getInitial,
} from './constants';
import { Image, More, Root, Stack } from './styled';
import type { AvatarProps, AvatarStackProps } from './types';

/**
 * A person: their photo, or a colored circle with the first letter of their
 * first name (or a neutral user icon when there is no name). The color comes
 * from `userId`, so a person looks the same everywhere. Not interactive: inside
 * a button or link it follows that parent.
 *
 * @example
 * <Avatar name="Ana Torres" userId={user.id} src={user.photo} />
 */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      src,
      name,
      userId,
      size = 'md',
      color,
      decorative = false,
      stacked = false,
      ...rest
    },
    ref,
  ) => {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [src]);
    const showImage = Boolean(src) && !failed;
    const initial = getInitial(name);
    const resolvedColor = color ?? getAvatarColor(userId);
    const a11y = decorative
      ? { 'aria-hidden': true as const }
      : { role: 'img' as const, 'aria-label': name || 'Unknown user' };
    return (
      <Root
        ref={ref}
        $size={size}
        $color={resolvedColor}
        $stacked={stacked}
        $image={showImage}
        data-color={resolvedColor ?? undefined}
        {...a11y}
        {...rest}
      >
        {showImage ? (
          <Image
            src={src}
            alt=""
            onError={() => setFailed(true)}
            draggable={false}
          />
        ) : initial ? (
          <span aria-hidden>{initial}</span>
        ) : (
          <IconUser
            size={AVATAR_SIZE[size].icon}
            aria-hidden
            data-testid="avatar-fallback-icon"
          />
        )}
      </Root>
    );
  },
);
Avatar.displayName = 'Avatar';

/**
 * People in a row. Shows up to `max` (3) avatars overlapped by 8px with a white
 * ring (the first one on top, the next ones tucked under it), then a "+N" circle. Each avatar has a tooltip with the name and the
 * "+N" tooltip lists the rest. One person shows as a single avatar (no ring)
 * whose tooltip has the name.
 *
 * @example
 * <AvatarStack items={team.map((p) => ({ id: p.id, name: p.name, src: p.photo }))} />
 */
export const AvatarStack = ({
  items,
  max = DEFAULT_STACK_MAX,
  size = 'md',
  'data-testid': testId,
}: AvatarStackProps) => {
  if (items.length === 0) return null;

  if (items.length === 1) {
    const p = items[0];
    return (
      <Tooltip content={p.name}>
        <Avatar
          name={p.name}
          src={p.src}
          userId={p.id}
          size={size}
          tabIndex={0}
          data-testid={testId}
        />
      </Tooltip>
    );
  }

  const shown = items.slice(0, max);
  const hidden = items.slice(max);
  return (
    <Stack
      data-testid={testId}
      role="group"
      aria-label={items.map((i) => i.name).join(', ')}
    >
      {/* The first avatar is on top: each next one tucks under the one before it. */}
      {shown.map((p, i) => (
        <Tooltip key={p.id} content={p.name}>
          <Avatar
            name={p.name}
            src={p.src}
            userId={p.id}
            size={size}
            stacked
            tabIndex={0}
            style={{ zIndex: shown.length - i + 1 }}
          />
        </Tooltip>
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
                <span key={h.id}>{h.name}</span>
              ))}
            </span>
          }
        >
          <More
            $size={size}
            tabIndex={0}
            style={{ position: 'relative', zIndex: 1 }}
            role="img"
            aria-label={`${hidden.length} more: ${hidden
              .map((h) => h.name)
              .join(', ')}`}
            data-testid={testId ? `${testId}-more` : undefined}
          >
            +{hidden.length}
          </More>
        </Tooltip>
      ) : null}
    </Stack>
  );
};

export {
  AVATAR_COLORS,
  AVATAR_SIZE,
  getAvatarColor,
  getInitial,
} from './constants';
export type {
  AvatarColor,
  AvatarProps,
  AvatarSize,
  AvatarStackItem,
  AvatarStackProps,
} from './types';
export default Avatar;
