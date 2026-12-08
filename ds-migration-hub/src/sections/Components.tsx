import { Badge, Box, Card, Flex, SegmentedControl, Select, Table, Text, TextField } from '@radix-ui/themes';
import { useMemo, useState } from 'react';
import type { Action, MappingRule, PropSummary, Snapshot } from '../types';
import { ACTIONS, ACTION_LABEL, LAYER_LABEL, num, pct } from '../lib/format';
import { ActionBadge, Confidence, Empty, MiniBar, Note, SectionHeader, StackBar, compatSegments } from '../components/ui';
import { SidePanel } from '../components/SidePanel';

type View = 'mapping' | 'longtail' | 'inventory';

const LONGTAIL_LABEL: Record<string, string> = {
  'styled-layout': 'Layout wrapper',
  composite: 'Composition of mapped components',
  'styled-primitive': 'Styled re-implementation of a primitive',
  'custom-visual': 'Custom UI from raw HTML',
  icon: 'Icon',
  'third-party': 'Third-party wrapper',
  'review-other': 'Unmapped package component',
  behavior: 'Behavior only',
};

export function Components({ s, openRule, setOpenRule }: { s: Snapshot; openRule: string | null; setOpenRule: (id: string | null) => void }) {
  const [view, setView] = useState<View>('mapping');
  const propsByDs = useMemo(() => new Map(s.props.map((p) => [p.ds, p])), [s.props]);
  const propsFor = (r: MappingRule) => (r.action === 'replace' ? propsByDs.get(r.ds) ?? propsByDs.get(r.ds.split(' / ')[0]) : undefined);
  const rule = s.mapping.rules.find((r) => r.id === openRule) ?? null;

  return (
    <>
      <SectionHeader
        title="Component Inventory & Impact"
        lead="Every legacy component mapped to a DS target and an action, with how much of its real usage converts without a decision."
        right={
          <SegmentedControl.Root value={view} onValueChange={(v) => setView(v as View)}>
            <SegmentedControl.Item value="mapping">Mapping</SegmentedControl.Item>
            <SegmentedControl.Item value="longtail">Long tail</SegmentedControl.Item>
            <SegmentedControl.Item value="inventory">DS inventory</SegmentedControl.Item>
          </SegmentedControl.Root>
        }
      />
      {view === 'mapping' && <MappingView s={s} propsFor={propsFor} onOpen={setOpenRule} />}
      {view === 'longtail' && <LongtailView s={s} />}
      {view === 'inventory' && <InventoryView s={s} />}

      <SidePanel open={!!rule} onOpenChange={(o) => !o && setOpenRule(null)} title={rule ? rule.ds : ''} subtitle={rule ? `${num(rule.instances)} instances · ${rule.implementations} implementations · ${rule.scenes} scenes` : ''}>
        {rule && <RuleDetail rule={rule} props={propsFor(rule)} />}
      </SidePanel>
    </>
  );
}

function MappingView({ s, propsFor, onOpen }: { s: Snapshot; propsFor: (r: MappingRule) => PropSummary | undefined; onOpen: (id: string) => void }) {
  const [q, setQ] = useState('');
  const [action, setAction] = useState<Action | 'all'>('all');
  const rows = s.mapping.rules.filter((r) => (action === 'all' || r.action === action)
    && (!q || (r.ds + ' ' + r.legacy.map((l) => l.name).join(' ')).toLowerCase().includes(q.toLowerCase())));
  const ruleTotal = s.mapping.rules.reduce((a, r) => a + r.instances, 0);
  return (
    <Card size="3">
      <Flex justify="between" align="center" gap="3" wrap="wrap" mb="3">
        <Flex gap="2" align="center" wrap="wrap">
          <TextField.Root size="2" placeholder="Search components" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search components" />
          <Select.Root value={action} onValueChange={(v) => setAction(v as Action | 'all')}>
            <Select.Trigger aria-label="Filter by action" />
            <Select.Content>
              <Select.Item value="all">All actions</Select.Item>
              {ACTIONS.map((a) => <Select.Item key={a} value={a}>{ACTION_LABEL[a]}</Select.Item>)}
            </Select.Content>
          </Select.Root>
        </Flex>
        <Flex gap="2" align="center"><Text size="1" color="gray">{rows.length} rules · {pct(ruleTotal, s.mapping.totalInstances)} of instances matched by a rule</Text><Confidence level="inferred" /></Flex>
      </Flex>
      <div className="table-scroll">
        <Table.Root size="1" className="table">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Legacy components</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>DS target</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Action</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end">Instances</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end">Impl.</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end">Scenes</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell width="170px">Prop compatibility</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {rows.map((r) => {
              const pc = propsFor(r);
              return (
                <Table.Row key={r.id} className="row-click" onClick={() => onOpen(r.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(r.id)}>
                  <Table.Cell><Text size="2">{[...new Set(r.legacy.map((l) => l.name))].slice(0, 4).join(', ')}</Text></Table.Cell>
                  <Table.Cell>{r.ds}</Table.Cell>
                  <Table.Cell><ActionBadge action={r.action} /></Table.Cell>
                  <Table.Cell justify="end" className="tnum">{num(r.instances)}</Table.Cell>
                  <Table.Cell justify="end" className="tnum">{r.implementations}</Table.Cell>
                  <Table.Cell justify="end" className="tnum">{r.scenes}</Table.Cell>
                  <Table.Cell>{pc ? <MiniBar segments={compatSegments(pc)} total={pc.n} /> : <Text size="1" color="gray">—</Text>}</Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table.Root>
        {!rows.length && <Empty>No rules match these filters.</Empty>}
      </div>
    </Card>
  );
}

function RuleDetail({ rule, props }: { rule: MappingRule; props?: PropSummary }) {
  return (
    <Flex direction="column" gap="5">
      <Box>
        <Flex gap="2" align="center" mb="2"><ActionBadge action={rule.action} /><Confidence level="inferred" /></Flex>
        <Text as="p" size="2">{rule.why}</Text>
      </Box>

      <Box>
        <Text as="div" weight="medium" mb="2">Legacy implementations</Text>
        <Table.Root size="1" className="table">
          <Table.Body>
            {rule.legacy.map((l) => (
              <Table.Row key={l.layer + l.name + l.paths[0]}>
                <Table.Cell>
                  <Text as="div" size="2" weight="medium">{l.name}</Text>
                  <Text as="div" size="1" color="gray">{LAYER_LABEL[l.layer] ?? l.layer}{l.paths[0] ? <> · <code>{l.paths[0]}</code></> : null}</Text>
                </Table.Cell>
                <Table.Cell justify="end" className="tnum">{num(l.instances)}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Box>

      <Box>
        <Flex justify="between" align="center" mb="2">
          <Text weight="medium">Prop compatibility</Text>
          {props && <Confidence level="verified (syntactic)" />}
        </Flex>
        {!props ? (
          <Text size="2" color="gray">{rule.action === 'replace' ? 'Not compared: compound component (parts differ), compared in V2.' : `Compared only for Replace rows. This row is ${ACTION_LABEL[rule.action]}.`}</Text>
        ) : (
          <>
            <StackBar segments={compatSegments(props)} total={props.n} />
            <Flex direction="column" gap="4" mt="4">
              {props.impls.filter((i) => i.n >= 3).map((i) => (
                <Box key={i.impl} className="impl">
                  <Flex justify="between" mb="1"><Text size="2" weight="medium">{i.impl.split(':')[1]} <Text color="gray" weight="regular">· {LAYER_LABEL[i.impl.split(':')[0]]}</Text></Text><Text size="1" color="gray">{num(i.n)} instances</Text></Flex>
                  <MiniBar segments={compatSegments(i)} total={i.n} />
                  {i.mechTop.length > 0 && <Text as="p" size="1" mt="2"><b>Codemod:</b> {i.mechTop.join(' · ')}</Text>}
                  {i.semTop.length > 0 && <Text as="p" size="1" mt="1"><b>Needs a decision:</b> {i.semTop.join(' · ')}</Text>}
                  {i.examples.length > 0 && <Text as="p" size="1" color="gray" mt="1">e.g. <code>{i.examples[0]}</code></Text>}
                </Box>
              ))}
            </Flex>
          </>
        )}
      </Box>
    </Flex>
  );
}

function LongtailView({ s }: { s: Snapshot }) {
  const [cls, setCls] = useState<string>('all');
  const groups = useMemo(() => {
    const g = new Map<string, { n: number; rows: number; action: Action }>();
    s.longtail.forEach((x) => { const e = g.get(x.class) ?? { n: 0, rows: 0, action: x.action }; e.n += x.instances; e.rows++; g.set(x.class, e); });
    return [...g.entries()].sort((a, b) => b[1].n - a[1].n);
  }, [s.longtail]);
  const total = s.longtail.reduce((a, x) => a + x.instances, 0);
  const rows = s.longtail.filter((x) => cls === 'all' || x.class === cls).slice(0, 300);
  return (
    <>
      <Note>
        <b>{num(s.longtail.length)} small local components</b> ({num(total)} instances, 6 or fewer each) match no rule. The engine classifies each one by what it renders, one level deep. <Confidence level="inferred" />
      </Note>
      <Card size="3" mb="4">
        <Table.Root size="1" className="table">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Class</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Action</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end">Components</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end">Instances</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {groups.map(([k, v]) => (
              <Table.Row key={k} className={`row-click ${cls === k ? 'row-selected' : ''}`} onClick={() => setCls(cls === k ? 'all' : k)}>
                <Table.Cell>{LONGTAIL_LABEL[k] ?? k}</Table.Cell>
                <Table.Cell><ActionBadge action={v.action} /></Table.Cell>
                <Table.Cell justify="end" className="tnum">{num(v.rows)}</Table.Cell>
                <Table.Cell justify="end" className="tnum">{num(v.n)}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Card>
      <Card size="3">
        <Flex justify="between" mb="3"><Text weight="medium">{cls === 'all' ? 'All long-tail components' : LONGTAIL_LABEL[cls]}</Text><Text size="1" color="gray">{rows.length < 300 ? rows.length : 'First 300'} shown</Text></Flex>
        <div className="table-scroll table-scroll--tall">
          <Table.Root size="1" className="table">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeaderCell>Component</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>File</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>Class</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell justify="end">Instances</Table.ColumnHeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {rows.map((x) => (
                <Table.Row key={x.layer + x.name + x.file}>
                  <Table.Cell>{x.name}</Table.Cell>
                  <Table.Cell><code className="path">{x.file}</code></Table.Cell>
                  <Table.Cell><Flex gap="2" align="center"><ActionBadge action={x.action} />{x.imitates && <Text size="1" color="gray">imitates {x.imitates}</Text>}</Flex></Table.Cell>
                  <Table.Cell justify="end" className="tnum">{x.instances}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </div>
      </Card>
    </>
  );
}

function InventoryView({ s }: { s: Snapshot }) {
  const levels = ['atoms', 'molecules', 'organisms', 'layouts', 'utilities'];
  const inv = [...s.dsInventory].sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level) || a.name.localeCompare(b.name));
  const missingReadme = inv.filter((c) => !c.inReadme && c.level !== 'utilities');
  return (
    <>
      <Note>
        <b>{inv.length} components</b> on <code>{s.meta.ds.branch}</code>, {inv.filter((c) => c.onMain).length} already on <code>{s.meta.product.branch}</code>.
        {missingReadme.length > 0 && <> Not mentioned in the DS README: {missingReadme.map((c) => c.name).join(', ')}.</>}
      </Note>
      <Card size="3">
        <div className="table-scroll">
          <Table.Root size="1" className="table">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeaderCell>Component</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>Level</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell justify="end">Stories</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>Tests</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>README</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>On main</Table.ColumnHeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {inv.map((c) => (
                <Table.Row key={c.level + c.name}>
                  <Table.Cell><Text weight="medium">{c.name}</Text></Table.Cell>
                  <Table.Cell><Text color="gray">{c.level}</Text></Table.Cell>
                  <Table.Cell justify="end" className="tnum">{c.stories || '—'}</Table.Cell>
                  <Table.Cell>{c.tests ? <Badge color="green" variant="soft">Yes</Badge> : <Badge color="gray" variant="soft">No</Badge>}</Table.Cell>
                  <Table.Cell>{c.inReadme ? <Badge color="green" variant="soft">Listed</Badge> : <Badge color="amber" variant="soft">Missing</Badge>}</Table.Cell>
                  <Table.Cell>{c.onMain ? <Badge color="green" variant="soft">Yes</Badge> : <Badge color="gray" variant="soft">Branch only</Badge>}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </div>
      </Card>
    </>
  );
}
