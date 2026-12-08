import { Badge, Flex, SegmentedControl, Text, TextField } from '@radix-ui/themes';
import { useEffect, useMemo, useState } from 'react';
import type { Screen, ScreenItem, Snapshot } from '../types';
import { LAYER_LABEL, num } from '../lib/format';
import { STATUS_FILL, STATUS_HELP, STATUS_LABEL, STATUS_ORDER, SCREEN_STATE_COLOR, SCREEN_STATE_LABEL, groupSections, progressOf, screenName, screenState, workTotal } from '../lib/status';
import { Empty, SectionHeader, StackBar } from '../components/ui';
import { ProgressBar } from '../components/ProgressBar';
import { SidePanel } from '../components/SidePanel';

type Sort = 'work' | 'progress' | 'name';
const left = (c: Screen['counts']) => c.change + c.create + c.review;

export function Sections({ s, openSection, setOpenSection }: { s: Snapshot; openSection: string | null; setOpenSection: (scene: string | null) => void }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('work');
  const [screen, setScreen] = useState<Screen | null>(null);

  useEffect(() => {
    if (openSection) document.getElementById('section-' + openSection)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, []); // only when arriving from Progress

  const sections = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = groupSections(s.screens.list, s.screens.sections)
      .map((x) => ({ ...x, screens: term && !x.name.toLowerCase().includes(term) ? x.screens.filter((sc) => (screenName(sc) + ' ' + sc.routes.map((r) => r.path).join(' ')).toLowerCase().includes(term)) : x.screens }))
      .filter((x) => x.screens.length);
    const by: Record<Sort, (a: typeof list[number], b: typeof list[number]) => number> = {
      work: (a, b) => left(b.counts) - left(a.counts),
      progress: (a, b) => progressOf(a.counts) - progressOf(b.counts),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return list.sort(by[sort]);
  }, [s, q, sort]);

  return (
    <>
      <SectionHeader
        title="Sections & screens"
        lead="Each section of the app, its screens, and how many components on each one already use the Design System, need to change, or need a new DS component first."
      />
      <Flex gap="3" mb="3" wrap="wrap" align="center">
        <TextField.Root placeholder="Search a section, screen or route" value={q} onChange={(e) => setQ(e.target.value)} style={{ minWidth: 280 }} />
        <SegmentedControl.Root value={sort} onValueChange={(v) => setSort(v as Sort)}>
          <SegmentedControl.Item value="work">Most work</SegmentedControl.Item>
          <SegmentedControl.Item value="progress">Least progress</SegmentedControl.Item>
          <SegmentedControl.Item value="name">A–Z</SegmentedControl.Item>
        </SegmentedControl.Root>
      </Flex>
      <Legend />

      {sections.length === 0 && <Empty>No section or screen matches “{q}”.</Empty>}
      <div className="sections">
        {sections.map((x) => {
          const open = openSection === x.scene || !!q.trim();
          return (
            <div key={x.scene} id={'section-' + x.scene} className="section-card" data-open={open}>
              <button className="section-row" aria-expanded={open} onClick={() => setOpenSection(openSection === x.scene ? null : x.scene)}>
                <span className="chev" aria-hidden="true">›</span>
                <span className="section-row__name">{x.name}<Text size="1" color="gray"> · {x.screens.length} {x.screens.length === 1 ? 'screen' : 'screens'}</Text></span>
                <ProgressBar value={progressOf(x.counts)} />
                <Counts c={x.counts} />
              </button>
              {open && (
                <div className="screens">
                  {x.screens.sort((a, b) => left(b.counts) - left(a.counts)).map((sc) => {
                    const st = screenState(sc.counts);
                    return (
                      <button key={sc.entry} className="screen-row" onClick={() => setScreen(sc)}>
                        <span className="screen-row__name">
                          <span>{screenName(sc)}</span>
                          <code className="path">{sc.routes[0]?.path}{sc.routes.length > 1 ? ` +${sc.routes.length - 1}` : ''}</code>
                        </span>
                        <span><Badge color={SCREEN_STATE_COLOR[st]} variant="soft" radius="small">{SCREEN_STATE_LABEL[st]}</Badge></span>
                        <ProgressBar value={progressOf(sc.counts)} />
                        <Counts c={sc.counts} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <SidePanel open={!!screen} onOpenChange={(o) => !o && setScreen(null)} title={screen ? screenName(screen) : ''} subtitle={screen ? `${sectionLabel(screen) !== screenName(screen) ? sectionLabel(screen) + ' · ' : ''}${num(workTotal(screen.counts))} components` : ''}>
        {screen && <ScreenDetail sc={screen} />}
      </SidePanel>
    </>
  );
}

const sectionLabel = (sc: Screen) => groupSections([sc])[0].name;

function Counts({ c }: { c: Screen['counts'] }) {
  return (
    <span className="counts tnum">
      {STATUS_ORDER.map((k) => (
        <span key={k} title={STATUS_LABEL[k]} className={c[k] ? '' : 'counts--zero'}>
          <span className="swatch" style={{ background: STATUS_FILL[k] }} />{num(c[k])}
        </span>
      ))}
    </span>
  );
}

function Legend() {
  return (
    <Flex gap="4" wrap="wrap" mb="3">
      {STATUS_ORDER.map((k) => (
        <Flex key={k} align="center" gap="1" title={STATUS_HELP[k]}>
          <span className="swatch" style={{ background: STATUS_FILL[k] }} /><Text size="1" color="gray">{STATUS_LABEL[k]}</Text>
        </Flex>
      ))}
    </Flex>
  );
}

function ScreenDetail({ sc }: { sc: Screen }) {
  const st = screenState(sc.counts);
  const groups = (['change', 'create', 'review', 'applied'] as const).map((k) => ({ k, items: sc.items.filter((i) => i.status === k) })).filter((g) => g.items.length);
  return (
    <Flex direction="column" gap="5">
      <div>
        <Flex gap="2" mb="3" wrap="wrap">
          <Badge color={SCREEN_STATE_COLOR[st]} variant="soft" radius="small">{SCREEN_STATE_LABEL[st]}</Badge>
          <Badge color="gray" variant="outline" radius="small">Design approval: not tracked</Badge>
          <Badge color="gray" variant="outline" radius="small">QA: not tracked</Badge>
        </Flex>
        <StackBar height={12} segments={STATUS_ORDER.map((k) => ({ key: k, value: sc.counts[k], color: STATUS_FILL[k], label: STATUS_LABEL[k] }))} />
      </div>

      {groups.map((g) => (
        <div key={g.k}>
          <Flex align="center" gap="2" mb="2">
            <span className="swatch" style={{ background: STATUS_FILL[g.k] }} />
            <Text weight="medium">{STATUS_LABEL[g.k]}</Text>
            <Text size="2" color="gray" className="tnum">{num(sc.counts[g.k])}</Text>
          </Flex>
          <Text as="div" size="1" color="gray" mb="2">{STATUS_HELP[g.k]}</Text>
          <div className="items">
            {g.items.map((i) => <Item key={i.status + i.name + i.layer + i.ds} i={i} />)}
          </div>
        </div>
      ))}

      <div>
        <Text as="div" weight="medium" mb="2">Routes</Text>
        {sc.routes.map((r) => <div key={r.key}><code className="path">{r.path}</code>{r.guarded && <Text size="1" color="gray"> · permission-gated</Text>}</div>)}
        <Text as="div" size="1" color="gray" mt="2">
          Entry <code className="path">{sc.entry}</code> · {sc.files} files{sc.scenesUsed.length > 1 ? ` · also uses ${sc.scenesUsed.slice(1).join(', ')}` : ''}
        </Text>
      </div>
    </Flex>
  );
}

function Item({ i }: { i: ScreenItem }) {
  const showTarget = i.status !== 'applied' && i.ds && i.ds !== i.name;
  return (
    <div className="item">
      <span>
        <b>{i.name}</b>
        {i.status !== 'applied' && <Text size="1" color="gray"> {LAYER_LABEL[i.layer] ?? i.layer}</Text>}
        {showTarget && <Text color="gray"> → {i.ds}</Text>}
        {i.status === 'change' && i.action === 'adapt' && <Text size="1" color="amber"> · API differs</Text>}
      </span>
      <Text size="2" className="tnum">{num(i.n)}</Text>
    </div>
  );
}
