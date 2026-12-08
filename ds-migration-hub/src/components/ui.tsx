// Small shared building blocks. Built on Radix Themes (the DS's documented fallback)
// and styled with UpKeep DS tokens, until the DS ships as an installable package.
import { Badge, Box, Card, Flex, Text, Tooltip } from '@radix-ui/themes';
import type { ReactNode } from 'react';
import type { Action } from '../types';
import { ACTION_COLOR, ACTION_HELP, ACTION_LABEL } from '../lib/format';

export function Kpi({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: 'muted' }) {
  return (
    <Card size="2" className="kpi">
      <Text as="div" className="kpi-label">{label}</Text>
      <Text as="div" className={tone === 'muted' ? 'kpi-value kpi-value--muted' : 'kpi-value'}>{value}</Text>
      {note && <Text as="div" className="kpi-note">{note}</Text>}
    </Card>
  );
}

export function ActionBadge({ action }: { action: Action }) {
  return (
    <Tooltip content={ACTION_HELP[action]}>
      <Badge color={ACTION_COLOR[action]} variant={action === 'exclude' ? 'outline' : 'soft'} radius="small">{ACTION_LABEL[action]}</Badge>
    </Tooltip>
  );
}

/** Confidence label: every number in the Hub says how it was obtained. */
export function Confidence({ level }: { level: string }) {
  const color = level.startsWith('verified') ? 'green' : level.startsWith('inferred') ? 'amber' : 'gray';
  return <Badge color={color} variant="outline" radius="small">{level}</Badge>;
}

export interface Segment { key: string; value: number; color: string; label: string }

/** One horizontal bar split into parts of a whole, with a legend. */
export function StackBar({ segments, total, height = 12 }: { segments: Segment[]; total?: number; height?: number }) {
  const sum = total ?? segments.reduce((a, s) => a + s.value, 0);
  return (
    <Box>
      <div className="stack" style={{ height }} role="img" aria-label={segments.map((s) => `${s.label} ${s.value}`).join(', ')}>
        {segments.filter((s) => s.value > 0).map((s) => (
          <Tooltip key={s.key} content={`${s.label}: ${s.value.toLocaleString('en-US')} (${((s.value / sum) * 100).toFixed(1)}%)`}>
            <i style={{ width: `${(s.value / sum) * 100}%`, background: s.color }} />
          </Tooltip>
        ))}
      </div>
      <Flex className="legend" wrap="wrap" gap="3" mt="2">
        {segments.map((s) => (
          <Flex key={s.key} align="center" gap="1">
            <span className="swatch" style={{ background: s.color }} />
            <Text size="1" color="gray">{s.label}</Text>
            <Text size="1" weight="medium">{((s.value / sum) * 100).toFixed(0)}%</Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

/** Compact bar without legend, for table cells. */
export function MiniBar({ segments, total }: { segments: Segment[]; total: number }) {
  return (
    <Tooltip content={segments.map((s) => `${s.label}: ${s.value}`).join(' · ')}>
      <div className="stack stack--mini">
        {segments.filter((s) => s.value > 0).map((s) => <i key={s.key} style={{ width: `${(s.value / total) * 100}%`, background: s.color }} />)}
      </div>
    </Tooltip>
  );
}

export function SectionHeader({ title, lead, right }: { title: string; lead?: ReactNode; right?: ReactNode }) {
  return (
    <Flex justify="between" align="end" gap="4" wrap="wrap" mb="4">
      <Box>
        <h2 className="section-title">{title}</h2>
        {lead && <p className="section-lead">{lead}</p>}
      </Box>
      {right}
    </Flex>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <div className="note">{children}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

/** Prop-compatibility colors: drop-in, codemod-able, needs a decision, unknown (spread props). */
export const COMPAT_COLORS = {
  direct: 'var(--color-surface-success-strong-rest)',
  mech: 'var(--color-surface-accent-strong-rest)',
  sem: 'var(--color-surface-warning-strong-rest)',
  spread: 'var(--color-surface-neutral-strong-rest)',
};
export const compatSegments = (p: { direct: number; mech: number; sem: number; spread: number }): Segment[] => [
  { key: 'direct', value: p.direct, color: COMPAT_COLORS.direct, label: 'Drop-in' },
  { key: 'mech', value: p.mech, color: COMPAT_COLORS.mech, label: 'Codemod (mapping table)' },
  { key: 'sem', value: p.sem, color: COMPAT_COLORS.sem, label: 'Needs a decision' },
  { key: 'spread', value: p.spread, color: COMPAT_COLORS.spread, label: 'Unknown (spread props)' },
];
