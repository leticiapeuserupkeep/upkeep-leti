// Progress model shared by the Progress and Sections views.
import type { ItemStatus, Screen, ScreenItem, SectionData, StatusCounts } from '../types';

export const STATUS_ORDER: ItemStatus[] = ['applied', 'change', 'create', 'review'];

export const STATUS_LABEL: Record<ItemStatus, string> = {
  applied: 'Already DS',
  change: 'To change',
  create: 'To create',
  review: 'To review',
  ok: 'No change needed',
};

export const STATUS_HELP: Record<ItemStatus, string> = {
  applied: 'Already uses a Design System component',
  change: 'A DS component exists: swap it in (same role, or with a small API change)',
  create: 'The DS has no component for this yet',
  review: 'Needs a person to decide what it should become',
  ok: 'Layout wrappers and behavior-only components; they migrate through their children',
};

export const STATUS_FILL: Record<ItemStatus, string> = {
  applied: 'var(--color-surface-success-strong-rest)',
  change: 'var(--color-surface-accent-strong-rest)',
  create: 'var(--color-surface-error-strong-rest)',
  review: 'var(--color-surface-neutral-strong-rest)',
  ok: 'var(--color-surface-neutral-soft-active)',
};

/** Components that count toward progress (excludes "no change needed"). */
export const workTotal = (c: StatusCounts) => c.applied + c.change + c.create + c.review;
export const progressOf = (c: StatusCounts) => (workTotal(c) ? c.applied / workTotal(c) : 0);

export const sumCounts = (list: StatusCounts[]): StatusCounts =>
  list.reduce((a, c) => ({ applied: a.applied + c.applied, change: a.change + c.change, create: a.create + c.create, review: a.review + c.review, ok: a.ok + c.ok }),
    { applied: 0, change: 0, create: 0, review: 0, ok: 0 });

export type ScreenState = 'done' | 'progress' | 'todo' | 'none';
export const SCREEN_STATE_LABEL: Record<ScreenState, string> = {
  done: 'Migrated in code',
  progress: 'In progress',
  todo: 'Not started',
  none: 'No DS components',
};
export const SCREEN_STATE_COLOR: Record<ScreenState, 'green' | 'indigo' | 'gray'> = { done: 'green', progress: 'indigo', todo: 'gray', none: 'gray' };

/** Code status only. Design approval and functional QA are separate and are never inferred from imports. */
export function screenState(c: StatusCounts): ScreenState {
  const t = workTotal(c);
  if (t === 0) return 'none';
  if (c.create === 0 && c.applied / t >= 0.95) return 'done';
  return c.applied > 0 ? 'progress' : 'todo';
}

const humanize = (s: string) => s.replace(/V(\d)/g, ' V$1').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\bAnd\b/g, '&').trim();
export const sectionName = (scene: string) => humanize(scene);

export function screenName(s: Screen) {
  const rest = s.entry.replace(/^src\/scenes\/[^/]+\/?/, '').replace(/\/?index\.[jt]sx?$/, '').replace(/\.[jt]sx?$/, '');
  if (!rest) return sectionName(s.scene);
  return humanize(rest.split('/').pop() as string);
}

export interface Section { scene: string; name: string; screens: Screen[]; counts: StatusCounts; items: ScreenItem[] }
/** Sections with their screens. Uses the engine's per-section totals (shared files counted once) when present. */
export function groupSections(screens: Screen[], data?: SectionData[]): Section[] {
  const m = new Map<string, Screen[]>();
  screens.forEach((s) => m.set(s.scene, [...(m.get(s.scene) ?? []), s]));
  const byScene = new Map((data ?? []).map((d) => [d.scene, d]));
  return [...m.entries()].map(([scene, list]) => {
    const d = byScene.get(scene);
    return { scene, name: sectionName(scene), screens: list, counts: d ? d.counts : sumCounts(list.map((x) => x.counts)), items: d ? d.items : list.flatMap((x) => x.items) };
  });
}
export const workLeft = (c: StatusCounts) => c.change + c.create + c.review;
