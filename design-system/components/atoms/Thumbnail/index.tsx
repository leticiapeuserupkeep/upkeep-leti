import React, { forwardRef, useEffect, useRef, useState } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { HoverCard } from 'radix-ui';
import { IconChevronLeft } from 'design-system/icons/outlined';
import { IconChevronRight } from 'design-system/icons/outlined';
import { IconImages1 } from 'design-system/icons/outlined';
import { IconButton } from '../Button';
import { Tooltip } from '../Tooltip';
import {
  DEFAULT_STACK_MAX,
  EMPTY_ICON_SIZE,
  PREVIEW_TOOLTIP_MAX_WIDTH,
} from './constants';
import {
  Image,
  More,
  Preview,
  Root,
  SliderBar,
  SliderCount,
  SliderEmpty,
  SliderPanel,
  SliderStage,
  Stack,
} from './styled';
import type {
  ThumbnailItem,
  ThumbnailSize,
  ThumbnailProps,
  ThumbnailStackProps,
} from './types';

/**
 * A square image. Without a source (or if it fails) it shows a gray image icon
 * (16px at most). Not interactive: wrap it for clicks. For a list of images use
 * `ThumbnailStack`.
 *
 * @example
 * <Thumbnail src={asset.photo} alt={asset.name} />
 */
export const Thumbnail = forwardRef<HTMLSpanElement, ThumbnailProps>(
  ({ src, alt = '', size = 'md', ...rest }, ref) => {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [src]);
    const showImage = Boolean(src) && !failed;
    return (
      <Root
        ref={ref}
        $size={size}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        data-empty={showImage ? undefined : 'true'}
        {...rest}
      >
        {showImage ? (
          <Image
            src={src}
            alt=""
            onError={() => setFailed(true)}
            draggable={false}
          />
        ) : (
          <IconImages1
            size={EMPTY_ICON_SIZE}
            aria-hidden
            data-testid="thumbnail-empty-icon"
          />
        )}
      </Root>
    );
  },
);
Thumbnail.displayName = 'Thumbnail';

const PreviewImage = ({ item }: { item: ThumbnailItem }) => {
  const [failed, setFailed] = useState(false);
  if (!item.src || failed) return null;
  return (
    <Preview
      src={item.src}
      alt={item.alt ?? ''}
      onError={() => setFailed(true)}
    />
  );
};

/**
 * "+N": hovering (or focusing) it opens a small slider with the hidden images,
 * one at a time (180px at most) and arrows to see the next or the previous.
 */
const MoreSlider = ({
  items,
  size,
  label,
  testId,
}: {
  items: ThumbnailItem[];
  size: ThumbnailSize;
  label: string;
  testId?: string;
}) => {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  // The image that is leaving while the next one fades in (a soft crossfade).
  const [leaving, setLeaving] = useState<ThumbnailItem | null>(null);
  const [dir, setDir] = useState(1);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const count = items.length;
  const current = items[Math.min(index, count - 1)];
  const go = (delta: number) => {
    setLeaving(failed ? null : current);
    setDir(delta);
    setFailed(false);
    setIndex((i) => (i + delta + count) % count);
    const token = getComputedStyle(document.documentElement)
      .getPropertyValue('--motion-duration-base')
      .trim();
    const ms = parseFloat(token) || 0;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLeaving(null), ms);
  };
  return (
    <HoverCard.Root
      openDelay={200}
      closeDelay={120}
      onOpenChange={(open) => {
        if (open) {
          setIndex(0);
          setFailed(false);
        }
      }}
    >
      <HoverCard.Trigger asChild>
        <More
          $size={size}
          tabIndex={0}
          role="img"
          aria-label={label}
          data-testid={testId}
        >
          +{count}
        </More>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <SliderPanel
          side="top"
          sideOffset={8}
          data-testid={testId ? `${testId}-slider` : undefined}
        >
          <SliderStage style={{ '--slide-dir': dir } as React.CSSProperties}>
            {leaving?.src ? (
              <Preview
                key={`out-${leaving.id}`}
                src={leaving.src}
                alt=""
                aria-hidden
                data-role="out"
              />
            ) : null}
            {failed || !current.src ? (
              <SliderEmpty>
                <IconImages1 size={EMPTY_ICON_SIZE} aria-hidden />
              </SliderEmpty>
            ) : (
              <Preview
                key={current.id}
                src={current.src}
                alt={current.alt ?? ''}
                onError={() => setFailed(true)}
                data-role="in"
                data-testid="thumbnail-slider-image"
              />
            )}
          </SliderStage>
          {count > 1 ? (
            <SliderBar>
              <IconButton
                variant="ghost"
                intent="neutral"
                size="sm"
                tooltip={false}
                aria-label="Previous image"
                icon={<IconChevronLeft />}
                onClick={() => go(-1)}
                data-testid="thumbnail-slider-prev"
              />
              <SliderCount aria-live="polite">
                {index + 1} / {count}
              </SliderCount>
              <IconButton
                variant="ghost"
                intent="neutral"
                size="sm"
                tooltip={false}
                aria-label="Next image"
                icon={<IconChevronRight />}
                onClick={() => go(1)}
                data-testid="thumbnail-slider-next"
              />
            </SliderBar>
          ) : null}
        </SliderPanel>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
};

/**
 * Images in a row: 2 thumbnails, then "+N". Hovering a thumbnail shows it
 * larger (180px at most); the "+N" opens a slider with the rest (one image, arrows for the next). No images
 * shows one empty thumbnail.
 *
 * @example
 * <ThumbnailStack items={asset.photos.map((p) => ({ id: p.id, src: p.url }))} />
 */
export const ThumbnailStack = ({
  items,
  max = DEFAULT_STACK_MAX,
  size = 'md',
  'data-testid': testId,
}: ThumbnailStackProps) => {
  const withImage = items.filter((i) => Boolean(i.src));
  if (withImage.length === 0) {
    return <Thumbnail size={size} data-testid={testId} />;
  }
  const shown = withImage.slice(0, max);
  const hidden = withImage.slice(max);
  return (
    <Stack data-testid={testId}>
      {shown.map((p) => (
        <Tooltip
          key={p.id}
          tone="light"
          maxWidth={PREVIEW_TOOLTIP_MAX_WIDTH}
          content={<PreviewImage item={p} />}
        >
          <Thumbnail src={p.src} alt={p.alt} size={size} tabIndex={0} />
        </Tooltip>
      ))}
      {hidden.length > 0 ? (
        <MoreSlider
          items={hidden}
          size={size}
          label={`${hidden.length} more image${hidden.length > 1 ? 's' : ''}`}
          testId={testId ? `${testId}-more` : undefined}
        />
      ) : null}
    </Stack>
  );
};

export { THUMBNAIL_SIZE } from './constants';
export type {
  ThumbnailItem,
  ThumbnailProps,
  ThumbnailSize,
  ThumbnailStackProps,
} from './types';
export default Thumbnail;
