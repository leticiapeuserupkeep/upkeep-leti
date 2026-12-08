import React from 'react';
import type { CSSProperties, ReactNode } from 'react';
import styled, { keyframes } from 'styled-components';
import { IconMagnifyingGlass } from 'design-system/icons/outlined';
import { IconBox2 } from 'design-system/icons/outlined';
import { Button } from '../../atoms/Button';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  'data-testid'?: string;
}

export interface EmptyStateProps {
  /**
   * `empty`: nothing created yet (an invitation to start).
   * `no-results`: a search or filters matched nothing (offer to clear them).
   * @default 'empty'
   */
  kind?: 'empty' | 'no-results';
  /** 24px icon in the soft tile. Defaults to a box (empty) or a magnifier (no results). */
  icon?: ReactNode;
  /** Names the space or the outcome: "Add your first meter", "No meters match". */
  title: ReactNode;
  /** One or two sentences: what goes here, or what to try. */
  description?: ReactNode;
  /** The main action (solid): "Add meter". Only one. */
  primaryAction?: EmptyStateAction;
  /** A second action (outline neutral): "Import", "Clear filters". */
  secondaryAction?: EmptyStateAction;
  /** A text-only action (ghost, blue): "Learn more", "View guide". */
  textAction?: EmptyStateAction;
  /** Help links or tips under the actions, separated by a divider. */
  footer?: ReactNode;
  /** `sm` inside cards, panels and table bodies; `md` for a page. @default 'md' */
  size?: 'sm' | 'md';
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
}

const appear = keyframes`
  from { opacity: 0; transform: translateY(var(--motion-distance-sm)); }
  to { opacity: 1; transform: none; }
`;

const Root = styled.section<{ $size: 'sm' | 'md' }>`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  width: 100%;
  max-width: ${({ $size }: { $size: 'sm' | 'md' }) =>
    $size === 'sm' ? '320px' : '408px'};
  margin: 0 auto;
  padding: ${({ $size }: { $size: 'sm' | 'md' }) =>
    $size === 'sm'
      ? 'var(--space-xl) var(--space-md)'
      : 'var(--space-3xl) var(--space-md)'};
  text-align: center;
  color: var(--color-text-default);
  animation: ${appear} var(--motion-duration-base) var(--motion-ease-out) both;
`;

/** Soft tile, radius 12, 24px icon (Figma emptyStateContent). */
const IconTile = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-2xl, 48px);
  height: var(--size-2xl, 48px);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface-neutral-soft-rest);
  color: var(--color-icon-subtle);

  & > svg {
    width: 24px;
    height: 24px;
  }
`;

const Texts = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
`;

const Title = styled.h2<{ $size: 'sm' | 'md' }>`
  margin: 0;
  font-size: ${({ $size }: { $size: 'sm' | 'md' }) =>
    $size === 'sm' ? 'var(--text-font-size-sm)' : 'var(--text-font-size-md)'};
  line-height: ${({ $size }: { $size: 'sm' | 'md' }) =>
    $size === 'sm'
      ? 'var(--text-line-height-sm)'
      : 'var(--text-line-height-md)'};
  font-weight: var(--font-weight-medium);
  color: var(--color-text-default);
`;

const Description = styled.p`
  margin: 0;
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
  color: var(--color-text-subtle);
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-xs);
`;

const Footer = styled.div`
  width: 100%;
  padding-top: var(--space-md);
  border-top: 1px solid var(--color-border-neutral-base);
  font-size: var(--text-font-size-xs);
  line-height: var(--text-line-height-xs);
  color: var(--color-text-subtle);
  text-align: left;

  ul {
    margin: 0;
    padding-left: var(--space-md);
    list-style: disc;
  }

  li + li {
    margin-top: var(--space-2xs);
  }
`;

/**
 * Empty state: what goes in a space that has nothing yet, or why a search
 * or filter found nothing, and what to do next. Soft icon tile, title,
 * one-line description, then the actions side by side (main CTA, secondary,
 * text-only), optional help links. Centered, fades up with the base motion.
 *
 * Copy: an invitation, not an apology. Title names the space ("Add your
 * first meter"); no "Nothing here yet". For no results, say what to try.
 *
 * @example
 * <EmptyState
 *   title="Add your first meter"
 *   description="Track readings and trigger work orders when they pass a value."
 *   primaryAction={{ label: 'Add meter', onClick: toAddMeter }}
 *   secondaryAction={{ label: 'Import', onClick: toImport }}
 * />
 */
export const EmptyState = ({
  kind = 'empty',
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  textAction,
  footer,
  size = 'md',
  className,
  style,
  'data-testid': testId,
}: EmptyStateProps) => (
  <Root
    $size={size}
    className={className}
    style={style}
    data-kind={kind}
    data-testid={testId}
    aria-label={typeof title === 'string' ? title : undefined}
  >
    <IconTile aria-hidden>
      {icon ?? (kind === 'no-results' ? <IconMagnifyingGlass /> : <IconBox2 />)}
    </IconTile>
    <Texts>
      <Title $size={size}>{title}</Title>
      {description ? <Description>{description}</Description> : null}
    </Texts>
    {primaryAction || secondaryAction || textAction ? (
      // Side by side, 8px apart: main CTA, then the secondary, then the text action.
      <Actions>
        {primaryAction ? (
          <Button
            leadingIcon={primaryAction.icon}
            onClick={primaryAction.onClick}
            data-testid={primaryAction['data-testid']}
          >
            {primaryAction.label}
          </Button>
        ) : null}
        {secondaryAction ? (
          <Button
            variant="outline"
            intent="neutral"
            leadingIcon={secondaryAction.icon}
            onClick={secondaryAction.onClick}
            data-testid={secondaryAction['data-testid']}
          >
            {secondaryAction.label}
          </Button>
        ) : null}
        {textAction ? (
          <Button
            variant="ghost"
            intent="base"
            leadingIcon={textAction.icon}
            onClick={textAction.onClick}
            data-testid={textAction['data-testid']}
          >
            {textAction.label}
          </Button>
        ) : null}
      </Actions>
    ) : null}
    {footer ? <Footer>{footer}</Footer> : null}
  </Root>
);

export default EmptyState;
