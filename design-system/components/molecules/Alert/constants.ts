import type { AlertVariant } from './types';

/** Token name fragment of each variant in the color tokens. */
export const ALERT_TOKEN: Record<AlertVariant, string> = {
  info: 'accent',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

export const ALERT_VARIANTS: AlertVariant[] = [
  'info',
  'success',
  'warning',
  'error',
];
