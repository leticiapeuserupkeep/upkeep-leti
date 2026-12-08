import React from 'react';
import type { CSSProperties, ReactNode } from 'react';
import styled, { keyframes } from 'styled-components';

export interface SkeletonProps {
  /** `text` lines (height of a text line), `block` (any box), `circle` (avatars). @default 'text' */
  shape?: 'text' | 'block' | 'circle';
  /** Number of text lines; the last one is shorter. @default 1 */
  lines?: number;
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  /** While true shows the placeholder; when false renders `children`. @default true */
  loading?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
}

const pulse = keyframes`
  from { opacity: 1; }
  to { opacity: 0.5; }
`;

const Bone = styled.span<{ $circle: boolean }>`
  display: block;
  box-sizing: border-box;
  max-width: 100%;
  background-color: var(--color-surface-neutral-soft-rest);
  border-radius: ${({ $circle }: { $circle: boolean }) =>
    $circle ? '9999px' : 'var(--radius-2xs)'};
  /* Soft pulse; the durations are long on purpose (it lasts while data loads). */
  animation: ${pulse} 1000ms var(--motion-ease-standard) infinite alternate;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Lines = styled.span`
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  width: 100%;
`;

/**
 * Skeleton: a gray shape where content is about to appear, in its size, so
 * the page does not jump when it loads (Figma "skeleton": neutral soft,
 * radius 4, soft pulse). DS rule 14: this is the loading state for content
 * (tables, lists, cards, panels, pages); Spinner is only for small things.
 *
 * Wrap real content with `loading` to swap it in when ready. Hidden from
 * screen readers; mark the region `aria-busy` while loading.
 *
 * @example
 * <Skeleton lines={3} />
 * <Skeleton shape="circle" width={32} height={32} />
 * <Skeleton loading={isLoading}><AssetCard asset={asset} /></Skeleton>
 */
export const Skeleton = ({
  shape = 'text',
  lines = 1,
  width,
  height,
  loading = true,
  children,
  className,
  style,
  'data-testid': testId,
}: SkeletonProps) => {
  if (!loading) return <>{children}</>;
  if (shape === 'text' && lines > 1) {
    return (
      <Lines
        aria-hidden
        className={className}
        style={{ width, ...style }}
        data-testid={testId}
      >
        {Array.from({ length: lines }, (_, i) => (
          <Bone
            key={i}
            $circle={false}
            style={{
              height: height ?? '1em',
              width: i === lines - 1 ? '60%' : '100%',
            }}
          />
        ))}
      </Lines>
    );
  }
  return (
    <Bone
      aria-hidden
      $circle={shape === 'circle'}
      className={className}
      data-testid={testId}
      style={{
        width: width ?? (shape === 'circle' ? 32 : '100%'),
        height:
          height ?? (shape === 'text' ? '1em' : shape === 'circle' ? 32 : 24),
        ...style,
      }}
    />
  );
};

export default Skeleton;
