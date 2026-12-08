import React from 'react';
import type { SVGProps } from 'react';

/**
 * Pause in a circle, drawn like the filled Central circle icons (a disc with
 * the glyph cut out in white). The icon set has no pause-circle yet: replace
 * this with it when it does.
 */
export const IconPauseCircle = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <circle cx="12" cy="12" r="10.25" fill="currentColor" />
    <rect
      x="8.75"
      y="8"
      width="2.25"
      height="8"
      rx="1.125"
      fill="var(--color-icon-keep-white)"
    />
    <rect
      x="13"
      y="8"
      width="2.25"
      height="8"
      rx="1.125"
      fill="var(--color-icon-keep-white)"
    />
  </svg>
);
