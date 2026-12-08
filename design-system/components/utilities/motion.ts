import { css, keyframes } from 'styled-components';

/**
 * Motion presets on top of styles/motion-tokens.css (DS rule 13: every
 * change of state, position or visibility animates softly). Durations come
 * from tokens, which drop to 0 under prefers-reduced-motion, so nothing here
 * needs its own media query.
 *
 * Radix content keeps an element mounted while its exit animation runs
 * (data-state="closed"), so these give both the enter and the leave.
 */

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

/** Slides a short way from the trigger side, with a hint of scale. */
const floatIn = keyframes`
  from {
    opacity: 0;
    transform: translate(var(--motion-from-x, 0), var(--motion-from-y, 0))
      scale(var(--motion-scale-enter));
  }
  to { opacity: 1; transform: none; }
`;
const floatOut = keyframes`
  from { opacity: 1; transform: none; }
  to {
    opacity: 0;
    transform: translate(var(--motion-from-x, 0), var(--motion-from-y, 0))
      scale(var(--motion-scale-enter));
  }
`;

/** Rises into place (dialogs). */
const riseIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(var(--motion-distance-md)) scale(var(--motion-scale-enter));
  }
  to { opacity: 1; transform: none; }
`;
const riseOut = keyframes`
  from { opacity: 1; transform: none; }
  to {
    opacity: 0;
    transform: translateY(var(--motion-distance-md)) scale(var(--motion-scale-enter));
  }
`;

/**
 * Menus, select lists, popovers, tooltips: open with base + ease-out,
 * close faster with ease-in, out of the side they attach to (Radix sets
 * data-side and the transform origin).
 */
export const floatingMotion = css`
  transform-origin: var(
    --radix-popper-transform-origin,
    var(--radix-select-content-transform-origin, center top)
  );

  &[data-side='bottom'] {
    --motion-from-y: calc(var(--motion-distance-sm) * -1);
  }
  &[data-side='top'] {
    --motion-from-y: var(--motion-distance-sm);
  }
  &[data-side='right'] {
    --motion-from-x: calc(var(--motion-distance-sm) * -1);
  }
  &[data-side='left'] {
    --motion-from-x: var(--motion-distance-sm);
  }

  &[data-state='open'],
  &[data-state='delayed-open'],
  &[data-state='instant-open'] {
    animation: ${floatIn} var(--motion-duration-base) var(--motion-ease-out);
  }
  &[data-state='closed'] {
    animation: ${floatOut} var(--motion-duration-fast) var(--motion-ease-in);
  }
`;

/** Scrims: fade in slow, out fast. */
export const scrimMotion = css`
  &[data-state='open'] {
    animation: ${fadeIn} var(--motion-duration-slow) var(--motion-ease-out);
  }
  &[data-state='closed'] {
    animation: ${fadeOut} var(--motion-duration-base) var(--motion-ease-in);
  }
`;

/** Dialog panels: rise in slow, sink out faster. */
export const dialogMotion = css`
  &[data-state='open'] {
    animation: ${riseIn} var(--motion-duration-slow) var(--motion-ease-out);
  }
  &[data-state='closed'] {
    animation: ${riseOut} var(--motion-duration-base) var(--motion-ease-in);
  }
`;

const slideIn = keyframes`
  from { transform: translateX(var(--drawer-from-x, 100%)); }
  to { transform: none; }
`;
const slideOut = keyframes`
  from { transform: none; }
  to { transform: translateX(var(--drawer-from-x, 100%)); }
`;

/** Drawer panels: slide in from their edge (slow), out faster. */
export const drawerMotion = css`
  &[data-side='left'] {
    --drawer-from-x: -100%;
  }
  &[data-state='open'] {
    animation: ${slideIn} var(--motion-duration-slow) var(--motion-ease-out);
  }
  &[data-state='closed'] {
    animation: ${slideOut} var(--motion-duration-base) var(--motion-ease-in);
  }
`;

/** Hover, focus and selection color changes. */
export const stateTransition = (...props: string[]) =>
  props
    .map((p) => `${p} var(--motion-duration-fast) var(--motion-ease-standard)`)
    .join(', ');
