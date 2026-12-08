import { Card, Flex, Grid, Text } from '@radix-ui/themes';
import { Fragment } from 'react';
import type { Snapshot } from '../types';
import { dateTime, num, pct, shortSha } from '../lib/format';
import { STATUS_FILL, STATUS_HELP, STATUS_LABEL, STATUS_ORDER, SCREEN_STATE_LABEL, groupSections, progressOf, screenState, workTotal, type ScreenState } from '../lib/status';
import { Note, StackBar } from '../components/ui';
import { ProgressBar } from '../components/ProgressBar';
import { landingStatus, pickSections } from '../lib/recommend';
import { sectionName } from '../lib/status';

export function Progress({ s, prev, onOpenSection }: { s: Snapshot; prev: Snapshot | null; onOpenSection: (scene: string) => void }) {
  const t = s.screens.totals;
  const total = workTotal(t);
  const p = progressOf(t);
  const prevP = prev?.screens ? progressOf(prev.screens.totals) : null;
  const states = s.screens.list.reduce((a, x) => ({ ...a, [screenState(x.counts)]: (a[screenState(x.counts)] ?? 0) + 1 }), {} as Partial<Record<ScreenState, number>>);
  const sections = groupSections(s.screens.list, s.screens.sections).filter((x) => workTotal(x.counts) > 0)
    .sort((a, b) => (b.counts.change + b.counts.create + b.counts.review) - (a.counts.change + a.counts.create + a.counts.review));

  const picks = s.screens.gaps ? pickSections(s) : [];
  const land = landingStatus(s);

  return (
    <>
      {picks.length > 0 && (
        <Card size="2" mb="4" className="suggest">
          <Text as="div" size="1" weight="medium" className="suggest__label">Suggestion · where to start</Text>
          <ol className="suggest__list">
            {picks.map((x) => (
              <li key={x.kind}>
                <button className="suggest__row" onClick={() => onOpenSection(x.section.scene)}>
                  <span className="suggest__name">{sectionName(x.section.scene)}</span>
                  <span className="suggest__why">{x.summary}</span>
                  <span className="suggest__go" aria-hidden="true">›</span>
                </button>
              </li>
            ))}
          </ol>
          {land.onBranchOnly.length > 0 && (
            <Text as="div" size="1" color="gray" mt="2">
              Before any of them: {land.onBranchOnly.length} of {s.dsInventory.length} DS components exist only on <code>{s.meta.ds.branch}</code> and need to reach <code>{s.meta.product.branch}</code>.
            </Text>
          )}
        </Card>
      )}

      <Card size="4" mb="4">
        <Text as="div" size="2" color="gray">Design System migration</Text>
        <Flex align="baseline" gap="3" wrap="wrap" mt="1">
          <span className="hero-value">{pct(t.applied, total)}</span>
          <Text size="3">of the components on the app's screens already use the Design System</Text>
        </Flex>
        <Text as="div" size="2" color="gray" mt="1" mb="4">
          {num(t.applied)} of {num(total)} components
          {prevP !== null && <> · {p - prevP >= 0 ? '+' : ''}{((p - prevP) * 100).toFixed(1)} pts since the previous audit</>}
        </Text>
        <StackBar height={14} segments={STATUS_ORDER.map((k) => ({ key: k, value: t[k], color: STATUS_FILL[k], label: STATUS_LABEL[k] }))} />
      </Card>

      <Grid columns={{ initial: '2', md: '4' }} gap="3" mb="4">
        {STATUS_ORDER.map((k) => (
          <Card key={k} size="2">
            <Flex align="center" gap="2"><span className="swatch" style={{ background: STATUS_FILL[k] }} /><Text size="2" color="gray">{STATUS_LABEL[k]}</Text></Flex>
            <div className="kpi-value">{num(t[k])}</div>
            <Text as="div" size="1" color="gray" mt="1">{STATUS_HELP[k]}</Text>
          </Card>
        ))}
      </Grid>

      <Grid columns={{ initial: '1', md: '3' }} gap="4" align="start">
        <Card size="3" className="span-2">
          <Flex justify="between" align="baseline" mb="3" gap="2" wrap="wrap">
            <Text weight="medium">Sections with the most work left</Text>
            <Text size="1" color="gray">Components to change, create or review</Text>
          </Flex>
          <div className="list">
            {sections.slice(0, 10).map((x) => (
              <button key={x.scene} className="list-row" onClick={() => onOpenSection(x.scene)}>
                <span className="list-row__name">{x.name}<Text size="1" color="gray"> · {x.screens.length} {x.screens.length === 1 ? 'screen' : 'screens'}</Text></span>
                <ProgressBar value={progressOf(x.counts)} />
                <Text size="2" className="tnum list-row__num">{num(x.counts.change + x.counts.create + x.counts.review)} left</Text>
              </button>
            ))}
          </div>
        </Card>

        <Card size="3">
          <Text as="div" weight="medium" mb="3">Screens</Text>
          <dl className="kv kv--tight">
            {(['done', 'progress', 'todo', 'none'] as ScreenState[]).map((k) => (
              <Fragment key={k}><dt>{SCREEN_STATE_LABEL[k]}</dt><dd className="tnum">{states[k] ?? 0}</dd></Fragment>
            ))}
          </dl>
          <Text as="div" size="1" color="gray" mt="3">
            {s.screens.list.length} screens from {s.screens.routes} routes. "Migrated in code" means 95% of its components are DS and nothing is missing from the DS. It does not mean design-approved or QA'd: those are tracked separately.
          </Text>
        </Card>
      </Grid>

      <Note>
        Audit of <code>{s.meta.product.branch}@{shortSha(s.meta.product.commit)}</code> against <code>{s.meta.ds.branch}@{shortSha(s.meta.ds.commit)}</code> · {dateTime(s.meta.createdAt)} · methodology v{s.meta.methodologyVersion}.
        Counted from the code: each route is a screen, and its components are the ones used by the files it imports inside its section.
        Design approval and QA are not tracked yet.
      </Note>
    </>
  );
}
