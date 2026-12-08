import type { Action } from '../types';

export const num = (n: number) => n.toLocaleString('en-US');
export const pct = (n: number, d: number, digits = 0) => (d ? `${((n / d) * 100).toFixed(digits)}%` : '—');
export const shortSha = (sha: string) => sha.slice(0, 7);
export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const ACTIONS: Action[] = ['replace', 'adapt', 'create', 'review', 'keep', 'exclude'];

export const ACTION_LABEL: Record<Action, string> = {
  replace: 'Replace',
  adapt: 'Adapt',
  create: 'Create',
  review: 'Review',
  keep: 'Keep',
  exclude: 'Exclude',
};

export const ACTION_HELP: Record<Action, string> = {
  replace: 'A DS component exists with the same role',
  adapt: 'DS component exists but the API or a variant differs',
  create: 'No DS component yet',
  review: 'Needs a person to decide',
  keep: 'Layout wrapper or composition; migrates through its children',
  exclude: 'Not counted in adoption (layout primitive or behavior only)',
};

/** Radix Themes badge colors, matching the DS semantic intents. */
export const ACTION_COLOR: Record<Action, 'indigo' | 'amber' | 'red' | 'gray' | 'green'> = {
  replace: 'indigo',
  adapt: 'amber',
  create: 'red',
  review: 'gray',
  keep: 'green',
  exclude: 'gray',
};

export const LAYER_LABEL: Record<string, string> = {
  ds: 'Design System',
  'radix-themes': 'Radix Themes',
  atomic: '@atomic (legacy DS)',
  'legacy-shared': 'Legacy shared',
  core: 'core-components',
  'scene-local': 'Scene-local',
  'styled-local': 'Local styled',
  html: 'Raw HTML',
  'third-party': 'Third-party',
  'radix-primitives': 'Radix primitives',
  'same-file-or-unresolved': 'Same-file / unresolved',
  'other-local': 'Other local',
};

export const UI_LAYERS = ['ds', 'radix-themes', 'atomic', 'legacy-shared', 'core'] as const;
