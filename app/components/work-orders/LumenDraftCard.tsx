'use client'

import { ArrowRight, ClipboardList, Flag } from 'lucide-react'
import { formatDue, useWODraft, woDraft, type WOField } from '@/app/lib/lumen/workOrderDraft'

const LUMEN = '#710bff'
const FLAG: Record<string, string> = { High: 'var(--color-error)', Medium: 'var(--color-warning)', Low: 'var(--color-success)', None: 'var(--color-neutral-6)' }

/**
 * The chat-first way to make a work order: no form, just this card in the conversation. It is drawn live from the draft store, so it
 * fills in as Lumen works (the field being written glows, like the form's fields do) and changes when the user asks for changes.
 * Clicking it shows the draft in depth on the right: the New Work Order form on Work Orders, with the same values (Lumen never moves the
 * page by itself; its cards do). It stays here, live, while the form is open. Once the work order is created it gives way to the work
 * order's own card.
 */
export function LumenDraftCard() {
  const { values: v, active, working, open } = useWODraft()
  const glow = (f: WOField) => (active === f ? 'lumen-field-active' : '')
  const rows: Array<{ field: WOField; label: string; value: React.ReactNode }> = [
    { field: 'priority', label: 'Priority', value: v.priority ? <span className="inline-flex items-center gap-1"><Flag size={12} aria-hidden fill="currentColor" style={{ color: FLAG[v.priority] }} />{v.priority}</span> : null },
    { field: 'asset', label: 'Asset', value: v.asset || null },
    { field: 'location', label: 'Location', value: v.location || null },
    { field: 'assignee', label: 'Assigned to', value: v.assignee || null },
    { field: 'dueDate', label: 'Due', value: v.dueDate ? formatDue(v.dueDate) : null },
    { field: 'category', label: 'Category', value: v.category || null },
  ]
  return (
    <button
      type="button"
      onClick={() => woDraft.openDraft()}
      aria-label="Open the work order draft in the form"
      aria-pressed={open}
      className="lumen-card group flex w-full cursor-pointer flex-col gap-[var(--space-sm)] rounded-[var(--radius-sm)] p-[var(--space-md)] text-left active:scale-[0.995]"
    >
      <div className="flex items-center gap-[var(--space-sm)]">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-xs)]" style={{ background: `color-mix(in srgb, ${LUMEN} 12%, #fff)`, color: LUMEN }}><ClipboardList size={14} aria-hidden /></span>
        <span className="flex-1 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">New work order</span>
        <span className="rounded-full px-2 py-px text-[11px] font-medium" style={{ color: LUMEN, background: `color-mix(in srgb, ${LUMEN} 9%, #fff)` }}>{working ? 'Drafting…' : 'Draft'}</span>
        <ArrowRight size={16} aria-hidden className="shrink-0 text-[var(--color-text-default)] transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5" />
      </div>
      <div className={`rounded-[var(--radius-2xs)] ${glow('title')}`}>
        <p className={`m-0 text-[length:var(--font-size-md)] font-semibold leading-6 ${v.title ? 'text-[var(--color-text-default)]' : 'text-[var(--color-text-muted)]'}`}>{v.title || 'Untitled'}</p>
      </div>
      {v.description && (
        <p className={`m-0 line-clamp-2 rounded-[var(--radius-2xs)] text-[length:var(--font-size-sm)] text-[var(--color-text-muted)] ${glow('description')}`}>{v.description}</p>
      )}
      <div role="list" className="m-0 grid grid-cols-2 gap-x-[var(--space-md)] gap-y-1.5 border-t border-dashed border-[var(--color-border-neutral-rest)] pt-[var(--space-sm)]">
        {rows.map((r) => (
          <div key={r.field} role="listitem" className="flex min-w-0 flex-col">
            <span className="text-[11px] uppercase tracking-[0.02em] text-[var(--color-text-muted)]">{r.label}</span>
            <span className={`m-0 truncate rounded-[var(--radius-2xs)] text-[length:var(--font-size-sm)] ${r.value ? 'text-[var(--color-text-default)]' : 'text-[var(--color-neutral-7)]'} ${glow(r.field)}`}>{r.value ?? '—'}</span>
          </div>
        ))}
      </div>
    </button>
  )
}
