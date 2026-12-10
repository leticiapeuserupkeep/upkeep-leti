'use client'

import { useEffect, useState } from 'react'
import { Flag, ListFilter, X } from 'lucide-react'
import { Skeleton, Tooltip, TooltipProvider } from '@/app/components/ui'
import { LumenWorkOrder } from '@/app/components/ranger/LumenWorkOrder'
import { lumen, type LumenPanel } from '@/app/lib/lumen/conversation'

const ROWS = [
  { title: 'Replace conveyor belt', asset: 'Conveyor #3', due: '2 days overdue' },
  { title: 'Chiller filter change', asset: 'Chiller A', due: '5 days overdue' },
  { title: 'Forklift battery check', asset: 'Forklift 2', due: '1 day overdue' },
  { title: 'Compressor oil change', asset: 'Compressor 1', due: '3 days overdue' },
]

const KPIS = [{ label: 'Downtime this week', value: '6.5 h' }, { label: 'Open stops', value: '3' }, { label: 'Worst asset', value: 'Conveyor #3' }]

/**
 * What the full-page Chat opens to the right of the conversation: an artifact Lumen made or a small app. Both are placeholders for
 * the real content; the shell (header, close, surface) is what the Chat relies on.
 */
export function LumenSidePanel({ panel, open }: { panel: LumenPanel; open: boolean }) {
  // The first time it mounts it starts off-screen and slides in on the next frame (a mount that is already "open" would just appear).
  const [settled, setSettled] = useState(false)
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(() => setSettled(true))); return () => cancelAnimationFrame(id) }, [])
  const shown = open && settled
  // What it opens to is "made" for a moment first: a skeleton for 1.2 s, then the content fades in (it shows from the start, so the motion reads as one sequence).
  const [readyFor, setReadyFor] = useState<string | null>(null)
  useEffect(() => {
    if (!open) { const id = window.setTimeout(() => setReadyFor(null), 450); return () => window.clearTimeout(id) }
    const id = window.setTimeout(() => setReadyFor(panel.title), SKELETON_MS)
    return () => window.clearTimeout(id)
  }, [open, panel.title])
  const ready = readyFor === panel.title
  // Full height, to the right of the drawer-sized chat. It slides in from the right edge while the chat shrinks (same curve and time as the
  // drawer, and its width is exactly the room the chat gives up, so the two edges meet: the panel pushes the chat). Closing runs it backwards.
  return (
    <section
      aria-label={panel.title}
      aria-hidden={!open}
      inert={!open}
      className="fixed top-0 z-50 flex h-full flex-col border-l border-[var(--color-border-neutral-rest)] bg-[var(--color-surface-panel)]"
      style={{
        left: 'calc(var(--sidebar-w, 344px) + var(--lumen-drawer-w, 400px))',
        right: 0,
        transform: shown ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 420ms cubic-bezier(0.32, 0.72, 0, 1)',
      }}
    >
      {/* switching to another artifact or app while the chat stays: the content is replaced with a fade */}
      <div key={`${panel.title}:${ready}`} className="lumen-fade-in flex min-h-0 flex-1 flex-col">
      {!ready ? <PanelSkeleton panel={panel} /> : panel.kind === 'work-order' ? <LumenWorkOrder id={panel.workOrder?.id ?? 'WO-009'} data={panel.workOrder} /> : (
      <>
      <header className="flex items-center justify-between gap-[var(--space-md)] border-b border-[var(--color-border-neutral-rest)] px-[var(--space-lg)] py-[var(--space-md)]">
        <div className="min-w-0">
          <p className="m-0 truncate text-[length:var(--font-size-base)] font-semibold text-[var(--color-text-default)]">{panel.title}</p>
          <p className="m-0 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{panel.kind === 'artifact' ? `Artifact${panel.subtitle ? ` · ${panel.subtitle}` : ''}` : 'App'}</p>
        </div>
        <TooltipProvider delayDuration={300}>
        <Tooltip content={`Close ${panel.kind}`} side="bottom">
          <button type="button" aria-label={`Close ${panel.kind}`} onClick={() => lumen.closePanel()} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border-0 bg-transparent text-[var(--color-icon-muted)] hover:bg-[var(--color-surface-neutral-soft-rest)]">
            <X size={16} aria-hidden />
          </button>
        </Tooltip>
        </TooltipProvider>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-[var(--space-lg)]">
        {panel.kind === 'artifact' ? <ArtifactBody panel={panel} /> : (
          <div className="flex flex-col gap-[var(--space-lg)]">
            <div className="grid grid-cols-3 gap-[var(--space-md)]">
              {KPIS.map((k) => (
                <div key={k.label} className="rounded-[var(--radius-sm)] border border-[var(--color-border-neutral-rest)] p-[var(--space-md)]">
                  <p className="m-0 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{k.label}</p>
                  <p className="m-0 text-[length:var(--font-size-lg)] font-semibold text-[var(--color-text-default)]">{k.value}</p>
                </div>
              ))}
            </div>
            <ul className="m-0 flex list-none flex-col p-0">
              {ROWS.map((r) => (
                <li key={r.title} className="flex items-center justify-between border-b border-[var(--color-border-neutral-rest)] py-3 text-[length:var(--font-size-base)] text-[var(--color-text-default)]">
                  <span>{r.asset}</span><span className="text-[var(--color-text-muted)]">{r.due}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      </>
      )}
    </div>
    </section>
  )
}


const SKELETON_MS = 1200

/** The panel while its content is being made: the real title and close button, then grey blocks shaped like a toolbar and a table. */
function PanelSkeleton({ panel }: { panel: LumenPanel }) {
  return (
    <>
      <header className="flex items-center justify-between gap-[var(--space-md)] border-b border-[var(--color-border-neutral-rest)] px-[var(--space-lg)] py-[var(--space-md)]">
        <div className="min-w-0">
          <p className="m-0 truncate text-[length:var(--font-size-base)] font-semibold text-[var(--color-text-default)]">{panel.title}</p>
          <p className="m-0 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">Preparing…</p>
        </div>
        <button type="button" aria-label={`Close ${panel.kind}`} onClick={() => lumen.closePanel()} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border-0 bg-transparent text-[var(--color-icon-muted)] hover:bg-[var(--color-surface-neutral-soft-rest)]">
          <X size={16} aria-hidden />
        </button>
      </header>
      <div aria-busy className="flex flex-col gap-[var(--space-md)] p-[var(--space-lg)]">
        <div className="flex gap-[var(--space-sm)]"><Skeleton className="h-8 w-24" /><Skeleton className="h-8 w-32" /></div>
        <div className="flex flex-col gap-[var(--space-sm)] rounded-[var(--radius-md)] border border-[var(--color-border-neutral-rest)] p-[var(--space-md)]">
          {[0, 1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-8 w-full" />)}
        </div>
      </div>
    </>
  )
}

/** The full artifact behind a chat card: a list as a table, a chart as bars, numbers as big tiles. */
function ArtifactBody({ panel }: { panel: LumenPanel }) {
  const items = panel.items ?? []
  if (panel.variant === 'chart') {
    const max = Math.max(...items.map((i) => Number(i.meta)), 1)
    return (
      <div className="flex flex-col gap-[var(--space-lg)]">
        <div className="flex h-56 items-end gap-[var(--space-md)] border-b border-[var(--color-border-neutral-rest)] pb-2">
          {items.map((i) => (
            <div key={i.title} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{i.meta} h</span>
              <div className="w-full rounded-t-[var(--radius-xs)] bg-[var(--color-neutral-5)]" style={{ height: `${(Number(i.meta) / max) * 80}%` }} />
            </div>
          ))}
        </div>
        <div className="flex gap-[var(--space-md)]">{items.map((i) => <span key={i.title} className="flex-1 text-center text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{i.title}</span>)}</div>
      </div>
    )
  }
  if (panel.variant === 'stats') {
    return (
      <div className="grid grid-cols-3 gap-[var(--space-md)]">
        {items.map((i) => (
          <div key={i.title} className="rounded-[var(--radius-sm)] border border-[var(--color-border-neutral-rest)] p-[var(--space-md)]">
            <p className="m-0 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{i.title}</p>
            <p className="m-0 text-[length:var(--font-size-xl)] font-semibold text-[var(--color-text-default)]">{i.meta}</p>
          </div>
        ))}
      </div>
    )
  }
  const dueTone = panel.tone === 'warning' ? '#b26a00' : 'var(--color-danger, #e03131)'
  return (
    <div className="flex flex-col gap-[var(--space-md)]">
      {/* the list as the product shows it, already filtered */}
      <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
        <span className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-accent-9)] bg-[color-mix(in_srgb,var(--color-accent-9)_8%,#fff)] px-2 text-[length:var(--font-size-base)] text-[var(--color-accent-9)]"><ListFilter size={14} aria-hidden />Filters (1)</span>
        {panel.filter && <span className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-accent-9)] bg-[color-mix(in_srgb,var(--color-accent-9)_8%,#fff)] pl-2 pr-1.5 text-[length:var(--font-size-base)] text-[var(--color-accent-9)]">Status: {panel.filter}<X size={12} aria-hidden /></span>}
        <span className="ml-auto text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{items.length} of {items.length} items</span>
      </div>
      <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-neutral-rest)] bg-white">
        <table className="w-full border-collapse text-left text-[length:var(--font-size-base)] text-[var(--color-text-default)]">
          <thead>
            <tr className="bg-[var(--color-surface-neutral-soft-rest)] text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-muted)]">
              {['ID', 'Title', 'Location', 'Due', 'Priority'].map((h) => <th key={h} className="px-[var(--space-md)] py-2.5 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.title} className="border-t border-[var(--color-border-neutral-rest)] transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-surface-neutral-soft-rest)]">
                <td className="px-[var(--space-md)] py-3 text-[var(--color-accent-9)]">{i.id}</td>
                <td className="px-[var(--space-md)] py-3 font-medium">{i.title}</td>
                <td className="px-[var(--space-md)] py-3 text-[var(--color-text-muted)]">{i.place}</td>
                <td className="px-[var(--space-md)] py-3" style={{ color: dueTone }}>{i.due}</td>
                <td className="px-[var(--space-md)] py-3"><span className="inline-flex items-center gap-1.5"><Flag size={13} aria-hidden fill="currentColor" style={{ color: i.priority === 'High' ? 'var(--color-danger, #e03131)' : i.priority === 'Medium' ? '#f08c00' : '#2f9e44' }} />{i.priority}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
