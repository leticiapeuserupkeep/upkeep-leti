import styled, { css } from 'styled-components';
import {
  dialogMotion,
  drawerMotion,
  scrimMotion,
} from '../../utilities/motion';
import {
  DIALOG_MAX_HEIGHT,
  DIALOG_MIN_HEIGHT,
  DIALOG_WIDTH,
  DRAWER_WIDTH,
} from './constants';
import type { DialogSide, DialogSize, DialogStatus } from './constants';

/**
 * Scrim and centering box. The panel sits inside it, so a dialog taller
 * than the window never goes off screen: its body scrolls instead.
 */
export const Overlay = styled.div<{ $side?: DialogSide }>`
  position: fixed;
  inset: 0;
  /* Same layer as popovers (reset.css / uiLayers.ts): above drawers, and a
     menu opened inside the dialog paints over it by portal order. */
  z-index: var(--layer-popover);
  display: grid;
  place-items: center;
  padding: var(--space-xl) var(--space-md);
  background-color: var(--color-overlay-scrim);
  ${scrimMotion}

  ${({ $side = 'center' }: { $side?: DialogSide }) =>
    $side !== 'center' &&
    css`
      display: flex;
      justify-content: ${$side === 'right' ? 'flex-end' : 'flex-start'};
      padding: 0;
    `}
`;

interface PanelProps {
  $size: DialogSize;
  $side?: DialogSide;
}

export const Panel = styled.div<PanelProps>`
  box-sizing: border-box;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: ${({ $size, $side = 'center' }: PanelProps) =>
    $side === 'center' ? DIALOG_WIDTH[$size] : DRAWER_WIDTH[$size]};
  min-height: ${DIALOG_MIN_HEIGHT};
  max-height: ${DIALOG_MAX_HEIGHT};
  padding-block-start: var(--space-xl);
  padding-block-end: var(--space-xl);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface-panel);
  box-shadow: var(--elevation-6);
  color: var(--color-text-default);
  font-family: var(--font-system);
  outline: none;
  ${({ $side = 'center' }: PanelProps) =>
    $side === 'center'
      ? dialogMotion
      : css`
          height: 100dvh;
          min-height: 0;
          max-height: none;
          /* A drawer is flush with the window edge: no rounded corners. */
          border-radius: 0;
          ${drawerMotion}
        `}

  /* A detail header starts at the panel's top edge. */
  &:has(> [data-drawer-detail-header]) {
    padding-block-start: 0;
  }

  /* The footer bar closes the panel: no padding under it. */
  &:has(> [data-dialog-footer]) {
    padding-block-end: 0;
  }

  /* Shared spacing (one density for every size). */
  --dialog-inset: var(--space-xl); /* 24px: sides of every section */
  --dialog-header-pad: var(--space-md); /* 16px under the header */
  --dialog-body-pad: var(--space-xl); /* 24px under the body content */
  --dialog-footer-pad: var(--space-md); /* 16px above and below the buttons */
`;

export const Header = styled.div.attrs({ 'data-dialog-header': '' })<{
  $closeSize?: string;
}>`
  display: flex;
  align-items: flex-start;
  gap: var(--space-sm);
  padding-inline: var(--dialog-inset);
  /* Space under the header stays fixed while the body scrolls. */
  padding-block-end: var(--dialog-header-pad);
  flex-shrink: 0;

  /* Title never runs under the close button. */
  ${({ $closeSize }: { $closeSize?: string }) =>
    $closeSize &&
    css`
      padding-inline-end: calc(
        var(--space-lg) + ${$closeSize} + var(--space-xs)
      );
    `}
`;

export const HeaderText = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  overflow-wrap: anywhere;
`;

/**
 * The close button floats 20px from the panel's top and right edges. The
 * header keeps room for it.
 */
export const CloseSlot = styled.div`
  position: absolute;
  top: var(--space-lg);
  right: var(--space-lg);
  z-index: 1;
  display: flex;
`;

const STATUS_COLORS: Record<DialogStatus, { bg: string; icon: string }> = {
  // Success is brand blue, not green.
  success: {
    bg: 'var(--color-surface-accent-soft-hover)',
    icon: 'var(--color-icon-accent)',
  },
  warning: {
    bg: 'var(--color-surface-warning-soft-hover)',
    icon: 'var(--color-icon-warning)',
  },
  danger: {
    bg: 'var(--color-surface-error-soft-hover)',
    icon: 'var(--color-icon-error)',
  },
};

/**
 * 40px soft tile (radius 12) with a 24px icon in the middle, left of the
 * title. Will become its own DS component (sizes × colours).
 */
export const StatusIcon = styled.span<{ $status: DialogStatus }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm, 12px);
  background-color: ${({ $status }: { $status: DialogStatus }) =>
    STATUS_COLORS[$status].bg};
  color: ${({ $status }: { $status: DialogStatus }) =>
    STATUS_COLORS[$status].icon};

  & > svg {
    width: 24px;
    height: 24px;
  }
`;

/** Takes the remaining height and scrolls; header and footer stay put. */
export const Body = styled.div.attrs({ 'data-dialog-body': '' })`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding-inline: var(--dialog-inset);
  /* 24px under the content at md; the header holds the space above it.
     The body reaches 4px up under the header so focus rings on the first
     field are not clipped by the scroll area. */
  margin-block-start: calc(var(--space-2xs) * -1);
  padding-block: var(--space-2xs) var(--dialog-body-pad);
  color: var(--color-text-default);
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);
`;

const FOOTER_JUSTIFY = {
  end: 'flex-end',
  center: 'center',
  between: 'space-between',
} as const;

/** Footer bar: light top border, full panel width, always at the bottom. */
export const Footer = styled.div.attrs({ 'data-dialog-footer': '' })<{
  $align: keyof typeof FOOTER_JUSTIFY;
}>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: ${({ $align }: { $align: keyof typeof FOOTER_JUSTIFY }) =>
    FOOTER_JUSTIFY[$align]};
  gap: var(--space-sm);
  /* Short dialogs (min height) keep the footer at the bottom. */
  margin-block-start: auto;
  padding: var(--dialog-footer-pad) var(--dialog-inset);
  border-top: 1px solid var(--color-border-neutral-base);
  flex-shrink: 0;
`;

/** Left slot of the footer: pushes the actions to the right. */
export const FooterStart = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-inline-end: auto;
`;

/** Draggable edge of a drawer (the side facing the page). */
export const ResizeHandle = styled.div<{ $side: 'left' | 'right' }>`
  position: absolute;
  top: 0;
  bottom: 0;
  ${({ $side }: { $side: 'left' | 'right' }) =>
    $side === 'right' ? 'left: -4px;' : 'right: -4px;'}
  z-index: 2;
  width: 8px;
  cursor: col-resize;
  touch-action: none;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 3px;
    width: 2px;
    background-color: transparent;
    transition: background-color var(--motion-duration-fast, 120ms);
  }

  &:hover::after,
  &:focus-visible::after,
  &[data-dragging]::after {
    background-color: var(--color-border-accent-rest, currentColor);
  }

  &:focus-visible {
    outline: none;
  }
`;
