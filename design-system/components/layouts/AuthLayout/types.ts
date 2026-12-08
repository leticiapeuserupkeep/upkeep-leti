import type { ReactNode } from 'react';
import type { AuthHeroVariant } from './slides';

export interface AuthPageShellProps {
  children: ReactNode;
  /**
   * Controls which left-panel marketing slides rotate.
   * Forgot Password / SSO should use `'signin'`.
   */
  variant?: AuthHeroVariant;
  /** Optional content below the card (e.g. Schedule a tour). */
  belowCard?: ReactNode;
}

export interface AuthCardProps {
  children: ReactNode;
  /** Optional bottom section rendered below the card body. */
  footer?: ReactNode;
  /** CSS max-width for the card container. Defaults to `'100%'`. */
  maxWidth?: string;
  /**
   * Use taller text inputs — Sign In / Sign Up / Forgot / SSO.
   */
  tallInputs?: boolean;
  /**
   * Card min-height. Defaults to `520px` on desktop.
   * Forgot Password uses `AUTH_FORGOT_CARD_MIN_HEIGHT` (`400px`).
   * At ≤900px `AuthCardFrame` forces `min-height: auto` regardless.
   */
  minHeight?: string;
}

export interface AuthCardHeaderProps {
  /** Primary heading rendered as an h1. */
  title: ReactNode;
  /** Optional supporting copy below the heading. */
  subtitle?: ReactNode;
  /** Legacy: logo now lives on the marketing panel. Kept false by default. */
  showLogo?: boolean;
}
