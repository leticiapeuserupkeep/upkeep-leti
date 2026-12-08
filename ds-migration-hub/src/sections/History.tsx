import { Badge, Card, Flex, Table, Text } from '@radix-ui/themes';
import type { RunIndexEntry, Snapshot } from '../types';
import { ACTIONS, ACTION_LABEL, LAYER_LABEL, dateTime, num, shortSha } from '../lib/format';
import { Note, SectionHeader } from '../components/ui';

const signed = (d: number) => (d === 0 ? '0' : `${d > 0 ? '+' : ''}${num(d)}`);

export function History({ runs, current, previous, onSelect }: { runs: RunIndexEntry[]; current: Snapshot; previous: Snapshot | null; onSelect: (id: string) => void }) {
  return (
    <>
      <SectionHeader title="Audit History" lead="Every run is stored with its source branch, commit, scope and methodology version, so two runs can always be compared." />

      <Card size="3" mb="5">
        <Table.Root size="1" className="table">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Run</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Product</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Design System</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Scope</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Methodology</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Trigger</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {runs.map((r) => (
              <Table.Row key={r.id} className={`row-click ${r.id === current.meta.id ? 'row-selected' : ''}`} onClick={() => onSelect(r.id)}>
                <Table.Cell><Flex gap="2" align="center">{dateTime(r.createdAt)}{r.id === current.meta.id && <Badge variant="soft">Viewing</Badge>}</Flex></Table.Cell>
                <Table.Cell><code>{r.product.branch}@{shortSha(r.product.commit)}</code></Table.Cell>
                <Table.Cell><code>{r.ds.branch}@{shortSha(r.ds.commit)}</code></Table.Cell>
                <Table.Cell>{r.scope}</Table.Cell>
                <Table.Cell>v{r.methodologyVersion}</Table.Cell>
                <Table.Cell>{r.trigger}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Card>

      {!previous ? (
        <Note><b>This is the baseline.</b> The next run is compared against it automatically: migrated and replaced components, new custom implementations, changes in adoption, and possible regressions.</Note>
      ) : (
        <Comparison current={current} previous={previous} />
      )}
    </>
  );
}

function Comparison({ current, previous }: { current: Snapshot; previous: Snapshot }) {
  const layers = Object.keys({ ...current.scan.product.layerTotals, ...previous.scan.product.layerTotals });
  const prevRules = new Map(previous.mapping.rules.map((r) => [r.id, r]));
  const ruleChanges = current.mapping.rules
    .map((r) => ({ r, d: r.instances - (prevRules.get(r.id)?.instances ?? 0) }))
    .filter((x) => x.d !== 0)
    .sort((a, b) => a.d - b.d);
  const prevLong = new Set(previous.longtail.map((x) => x.layer + x.name + x.file));
  const newCustom = current.longtail.filter((x) => !prevLong.has(x.layer + x.name + x.file) && ['styled-primitive', 'custom-visual'].includes(x.class));
  const sameMethod = current.meta.methodologyVersion === previous.meta.methodologyVersion && current.meta.mappingVersion === previous.meta.mappingVersion;

  return (
    <>
      {!sameMethod && <Note><b>Methodology changed</b> between these runs (v{previous.meta.methodologyVersion} → v{current.meta.methodologyVersion}, mapping {previous.meta.mappingVersion} → {current.meta.mappingVersion}). Some differences come from the method, not the code.</Note>}
      <Flex gap="4" direction={{ initial: 'column', md: 'row' }}>
        <Card size="3" style={{ flex: 1 }}>
          <Text as="div" weight="medium" mb="3">Instances by layer</Text>
          <Table.Root size="1" className="table">
            <Table.Body>
              {layers.map((k) => { const d = (current.scan.product.layerTotals[k] ?? 0) - (previous.scan.product.layerTotals[k] ?? 0); return (
                <Table.Row key={k}><Table.Cell>{LAYER_LABEL[k] ?? k}</Table.Cell><Table.Cell justify="end" className={`tnum ${d > 0 && k === 'ds' ? 'up' : d < 0 && k === 'ds' ? 'down' : ''}`}>{signed(d)}</Table.Cell></Table.Row>
              ); })}
            </Table.Body>
          </Table.Root>
        </Card>
        <Card size="3" style={{ flex: 1 }}>
          <Text as="div" weight="medium" mb="3">Instances by action</Text>
          <Table.Root size="1" className="table">
            <Table.Body>
              {ACTIONS.map((a) => <Table.Row key={a}><Table.Cell>{ACTION_LABEL[a]}</Table.Cell><Table.Cell justify="end" className="tnum">{signed((current.mapping.byAction[a] ?? 0) - (previous.mapping.byAction[a] ?? 0))}</Table.Cell></Table.Row>)}
            </Table.Body>
          </Table.Root>
        </Card>
        <Card size="3" style={{ flex: 1 }}>
          <Text as="div" weight="medium" mb="3">Legacy patterns that changed</Text>
          {ruleChanges.length ? (
            <Table.Root size="1" className="table"><Table.Body>
              {ruleChanges.slice(0, 12).map(({ r, d }) => <Table.Row key={r.id}><Table.Cell>{r.ds}</Table.Cell><Table.Cell justify="end" className={`tnum ${d < 0 ? 'up' : 'down'}`}>{signed(d)}</Table.Cell></Table.Row>)}
            </Table.Body></Table.Root>
          ) : <Text size="2" color="gray">No change.</Text>}
        </Card>
      </Flex>
      <Card size="3" mt="4">
        <Text as="div" weight="medium" mb="2">New custom implementations</Text>
        {newCustom.length ? newCustom.slice(0, 20).map((x) => <Text as="div" size="2" key={x.file + x.name}>{x.name} <code className="path">{x.file}</code></Text>) : <Text size="2" color="gray">None since the previous run.</Text>}
      </Card>
    </>
  );
}
