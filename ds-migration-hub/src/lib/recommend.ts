// Deterministic "where to start" logic. Every pick carries the numbers that produced it.
import type { DsComponent, Gap, Snapshot } from '../types';
import { groupSections, workLeft, type Section } from './status';

/** DS target names in the mapping can be compound ("Tooltip / TruncationTooltip", "Text + TruncationTooltip"). */
const targetParts = (ds: string) => ds.replace(/\(.*?\)/g, '').split(/[/+]/).map((x) => x.trim()).filter(Boolean);

export type Availability = 'main' | 'branch' | 'unknown';
export function dsAvailability(ds: string | null, inv: DsComponent[]): Availability {
  if (!ds) return 'unknown';
  const parts = targetParts(ds);
  const found = parts.map((p) => inv.find((c) => c.name === p));
  if (found.some((c) => !c)) return 'unknown';
  return found.every((c) => c!.onMain) ? 'main' : 'branch';
}

/** Step 1: DS components that exist on the DS branch but not on main, and how much "to change" work waits on them. */
export function landingStatus(s: Snapshot) {
  const inv = s.dsInventory;
  const onBranchOnly = inv.filter((c) => !c.onMain);
  const change = s.screens.items ?? s.screens.list.flatMap((x) => x.items);
  const changeItems = change.filter((i) => i.status === 'change');
  const total = changeItems.reduce((a, i) => a + i.n, 0);
  const waiting: Record<string, number> = {};
  let onMain = 0;
  changeItems.forEach((i) => {
    const av = dsAvailability(i.ds, inv);
    if (av === 'main') onMain += i.n;
    else targetParts(i.ds ?? '').filter((p) => onBranchOnly.some((c) => c.name === p)).forEach((p) => { waiting[p] = (waiting[p] ?? 0) + i.n; });
  });
  return {
    onBranchOnly,
    onMainCount: inv.length - onBranchOnly.length,
    changeTotal: total,
    changeReadyOnMain: onMain,
    waiting: Object.entries(waiting).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n })),
  };
}

export interface Pick {
  kind: 'pilot' | 'scale' | 'core';
  title: string;
  section: Section;
  reasons: string[];
  /** One line: why this section, in this position. */
  summary: string;
  blockers: Gap[];
}

const fmt = (n: number) => n.toLocaleString('en-US');
const pctOf = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

/**
 * Three picks, in order:
 *  pilot — a contained section (80–400 components left) with nothing missing from the DS and the fewest decisions:
 *          proves the migration recipe (codemods, review, QA) at low risk.
 *  scale — the largest section with nothing missing from the DS: most progress per week once the recipe works.
 *  core  — the largest section overall: usually the core flow; it waits for the missing components and decisions.
 */
export function pickSections(s: Snapshot): Pick[] {
  const sections = groupSections(s.screens.list, s.screens.sections).filter((x) => workLeft(x.counts) > 0);
  const gaps = s.screens.gaps ?? { create: [], review: [] };
  const blockersOf = (x: Section) => gaps.create.filter((g) => g.sections.includes(x.scene));
  const decisionsOf = (x: Section) => gaps.review.filter((g) => g.sections.includes(x.scene));
  const describe = (x: Section) => {
    const c = x.counts; const left = workLeft(c);
    const r = [
      `${fmt(left)} components left across ${x.screens.length} ${x.screens.length === 1 ? 'screen' : 'screens'}`,
      `${pctOf(c.change, left)}% of them already have a DS component to swap in`,
    ];
    if (c.applied) r.push(`${pctOf(c.applied, c.applied + left)}% already migrated`);
    return r;
  };
  const used = new Set<string>();
  const picks: Pick[] = [];

  const pilot = sections
    .filter((x) => x.counts.create === 0 && workLeft(x.counts) >= 80 && workLeft(x.counts) <= 400)
    .sort((a, b) => a.counts.review - b.counts.review || b.screens.length - a.screens.length || workLeft(b.counts) - workLeft(a.counts))[0];
  if (pilot) {
    used.add(pilot.scene);
    picks.push({ kind: 'pilot', title: 'Start here: pilot', section: pilot, blockers: [],
      summary: `${fmt(workLeft(pilot.counts))} components across ${pilot.screens.length} screens, ${pctOf(pilot.counts.change, workLeft(pilot.counts))}% with a DS equivalent and nothing missing from the DS${pilot.counts.review ? '' : ' or waiting on a decision'}. Small enough to finish and set up the routine (codemods, review, QA).`,
      reasons: [...describe(pilot), pilot.counts.review ? `${fmt(pilot.counts.review)} components need a decision first` : 'Nothing missing from the DS and no open decisions', 'Small enough to finish, and to set up the codemods, review and QA routine'] });
  }
  const scale = sections.filter((x) => x.counts.create === 0 && !used.has(x.scene)).sort((a, b) => workLeft(b.counts) - workLeft(a.counts))[0];
  if (scale) {
    used.add(scale.scene);
    picks.push({ kind: 'scale', title: 'Then: biggest unblocked section', section: scale, blockers: [],
      summary: `The largest section with nothing missing from the DS: ${fmt(workLeft(scale.counts))} components, ${pctOf(scale.counts.change, workLeft(scale.counts))}% with a DS equivalent.`,
      reasons: [...describe(scale), 'Nothing missing from the DS: it can start as soon as the pilot routine works'] });
  }
  const core = sections.filter((x) => !used.has(x.scene)).sort((a, b) => workLeft(b.counts) - workLeft(a.counts))[0];
  if (core) {
    const b = blockersOf(core); const d = decisionsOf(core);
    picks.push({ kind: 'core', title: 'After the missing components: largest section', section: core, blockers: b,
      summary: `The largest section (${fmt(workLeft(core.counts))} components), but it waits for ${b.length ? b.map((g) => g.name).join(', ') : 'no missing component'}${d.length ? ` and ${d.length} open decisions` : ''}.`,
      reasons: [...describe(core), `Waits for ${b.length ? b.map((g) => g.name).join(', ') : 'no missing component'}${d.length ? ` and ${d.length} open decisions` : ''}`] });
  }
  return picks;
}
