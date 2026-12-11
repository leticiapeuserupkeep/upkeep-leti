'use client'

import { AlertCircle, ArrowRight, CheckCircle2, ShoppingCart } from 'lucide-react'
import { formatNeedBy, prChecks, prDraft, prTotal, usePRDraft, type PRField } from '@/app/lib/lumen/purchaseRequest'
import { money } from '@/app/lib/procurement'

const LUMEN = '#710bff'

/**
 * A purchase request Lumen is drafting in the chat: drawn live from the draft, so it fills in as Lumen works. Clicking it opens the
 * request on Procurement (the full form, with where each value came from); it stays here, live, while that's open.
 */
export function LumenPRCard() {
  const s = usePRDraft()
  const { values: v, active, working } = s
  const glow = (f: PRField) => (active === f ? 'lumen-field-active' : '')
  const checks = prChecks(s)
  const toCheck = checks.filter((c) => c.tone === 'warn').length
  const total = prTotal(v)
  const sourced = Object.keys(s.sources).length
  return (
    <button
      type="button"
      onClick={() => prDraft.openForm()}
      aria-label="Open the purchase request"
      className="lumen-card group flex w-full cursor-pointer flex-col gap-[var(--space-sm)] rounded-[var(--radius-sm)] p-[var(--space-md)] text-left active:scale-[0.995]"
    >
      <span className="flex items-center gap-[var(--space-sm)]">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-xs)]" style={{ background: `color-mix(in srgb, ${LUMEN} 12%, #fff)`, color: LUMEN }}><ShoppingCart size={14} aria-hidden /></span>
        <span className="flex-1 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">New purchase request</span>
        <span className="rounded-full px-2 py-px text-[11px] font-medium" style={{ color: LUMEN, background: `color-mix(in srgb, ${LUMEN} 9%, #fff)` }}>{working ? 'Drafting…' : 'Draft'}</span>
        <ArrowRight size={16} aria-hidden className="shrink-0 text-[var(--color-text-default)] transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5" />
      </span>
      <span className={`block rounded-[var(--radius-2xs)] text-[length:var(--font-size-md)] font-semibold leading-6 ${glow('title')} ${v.title ? 'text-[var(--color-text-default)]' : 'text-[var(--color-text-muted)]'}`}>{v.title || 'Untitled'}</span>
      {(v.asset || v.location) && (
        <span className={`block truncate text-[length:var(--font-size-sm)] text-[var(--color-text-muted)] ${glow('asset')} ${glow('location')}`}>{[v.asset, v.location].filter(Boolean).join(' · ')}</span>
      )}
      {v.lines.length > 0 && (
        <span className={`flex flex-col gap-1 rounded-[var(--radius-2xs)] border-t border-dashed border-[var(--color-border-neutral-rest)] pt-[var(--space-sm)] ${glow('lines')}`}>
          {v.lines.filter((l) => l.qty).map((l) => (
            <span key={l.item} className="flex items-baseline gap-[var(--space-sm)] text-[length:var(--font-size-sm)]">
              <span className="min-w-0 flex-1 truncate text-[var(--color-text-default)]">{l.qty} × {l.item}</span>
              {l.quote ? <span className="shrink-0 text-[12px] font-medium text-[var(--color-warning-11,#ab6400)]">{l.quote === 'requested' ? 'Quotes requested' : 'Quote needed'}</span>
                : <span className="shrink-0 text-[var(--color-text-muted)]">{l.vendor} · {money((l.qty ?? 0) * (l.unit ?? 0))}</span>}
            </span>
          ))}
          <span className="flex items-baseline justify-between text-[length:var(--font-size-sm)] font-semibold text-[var(--color-text-default)]">
            <span>Subtotal</span><span>{money(total)}</span>
          </span>
        </span>
      )}
      <span className="flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-1 border-t border-dashed border-[var(--color-border-neutral-rest)] pt-[var(--space-sm)] text-[12px] text-[var(--color-text-muted)]">
        <span className={`rounded-[var(--radius-2xs)] ${glow('needBy')}`}>Need by <span className="font-medium text-[var(--color-text-default)]">{v.needBy ? formatNeedBy(v.needBy) : '—'}</span></span>
        {sourced > 0 && <span>{sourced} values sourced</span>}
        {!working && checks.length > 0 && (toCheck > 0
          ? <span className="inline-flex items-center gap-1 font-medium text-[var(--color-warning-11,#ab6400)]"><AlertCircle size={12} aria-hidden />{toCheck} to check</span>
          : <span className="inline-flex items-center gap-1 font-medium text-[var(--color-success)]"><CheckCircle2 size={12} aria-hidden />Ready to submit</span>)}
      </span>
    </button>
  )
}
