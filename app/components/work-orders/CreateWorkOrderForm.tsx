'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Flag, ImagePlus, Sparkles, X } from 'lucide-react'
import { useFullPageTakeover } from '@/app/components/ranger/LumenDrawer'
import { Button, IconButton } from '@/app/components/ui'
import {
  ASSETS, ASSIGNEES, CATEGORIES, DURATIONS, FIELD_LABELS, LOCATIONS, PRIORITIES,
  useWODraft, woDraft, type WOField,
} from '@/app/lib/lumen/workOrderDraft'

/** Lumen's colour (Ranger's purple), for everything in the form that Lumen did or offers. */
const LUMEN = '#710bff'

const PRIORITY_FLAG: Record<string, string> = {
  None: 'var(--color-neutral-6)', Low: 'var(--color-success)', Medium: 'var(--color-warning)', High: 'var(--color-error)',
}

/**
 * The New Work Order form: the traditional, manual way, with a way in to Lumen. It covers the content area (right of the sidebar and of
 * the Lumen drawer, which pushes it over as it opens), so the user sees Lumen fill it in as they talk.
 */
export function CreateWorkOrderForm() {
  const { open, values, byLumen, active, attached, working } = useWODraft()
  // kept mounted for the closing motion
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  if (open && !mounted) setMounted(true)
  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => setShown(true), 20)   // after the first paint, so it animates in
      return () => window.clearTimeout(id)
    }
    const hide = window.setTimeout(() => setShown(false), 0)
    const unmount = window.setTimeout(() => setMounted(false), 320)
    return () => { window.clearTimeout(hide); window.clearTimeout(unmount) }
  }, [open])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[aria-label="Lumen"][aria-hidden="false"] :focus')) woDraft.closeForm() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  useFullPageTakeover(open)
  if (!mounted) return null

  const filledByLumen = byLumen.length
  const field = (name: WOField) => ({ active: active === name, lumen: byLumen.includes(name) })

  return (
    <section
      aria-label="New work order"
      className="fixed bottom-0 right-0 top-0 z-[45] flex flex-col bg-[var(--surface-canvas)]"
      style={{
        left: 'var(--lumen-drawer-w, 0px)',
        opacity: shown ? 1 : 0,
        transform: shown ? 'translateY(0)' : 'translateY(12px)',
        transition: 'left 420ms cubic-bezier(0.32, 0.72, 0, 1), opacity 260ms ease, transform 320ms cubic-bezier(0.32, 0.72, 0, 1)',
      }}
    >
      <header className="flex h-[60px] shrink-0 items-center gap-[var(--space-md)] border-b border-[var(--border-default)] bg-[var(--surface-primary)] px-[var(--space-lg)]">
        <IconButton label="Close" variant="ghost" size="md" onClick={() => woDraft.closeForm()}><X size={16} aria-hidden /></IconButton>
        <h1 className="m-0 flex-1 text-[length:var(--font-size-md)] font-semibold text-[var(--color-neutral-12)]">New Work Order</h1>
        <Button variant="secondary" size="md" onClick={() => woDraft.closeForm()}>Cancel</Button>
        <Button variant="primary" size="md" disabled={!values.title.trim() || working} onClick={() => woDraft.submit()}>Create Work Order</Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-[var(--space-lg)] px-[var(--space-lg)] py-[var(--space-xl)]">
          <LumenBanner attached={attached} working={working} filled={filledByLumen} />

          <div className="flex flex-col gap-[var(--space-lg)] rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-[var(--surface-primary)] p-[var(--space-xl)]">
            <Field name="title" label="Title" required {...field('title')}>
              <input id="wo-title" value={values.title} onChange={(e) => woDraft.setField('title', e.target.value)} placeholder="What needs to be done?" className={INPUT} />
            </Field>
            <Field name="description" label="Description" {...field('description')}>
              <textarea id="wo-description" rows={3} value={values.description} onChange={(e) => woDraft.setField('description', e.target.value)} placeholder="Add details, steps or what you’ve noticed" className={`${INPUT} h-auto resize-none py-2 leading-5`} />
            </Field>

            <Field name="priority" label="Priority" {...field('priority')}>
              <div role="radiogroup" aria-label="Priority" className="flex gap-[var(--space-xs)]">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={values.priority === p}
                    onClick={() => woDraft.setField('priority', p)}
                    className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[length:var(--font-size-base)] text-[var(--color-neutral-11)] transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-neutral-2)] aria-checked:border-[var(--color-accent-8)] aria-checked:bg-[var(--color-accent-2)] aria-checked:font-medium aria-checked:text-[var(--color-accent-11)]"
                  >
                    <Flag size={13} aria-hidden fill="currentColor" style={{ color: PRIORITY_FLAG[p] }} />{p}
                  </button>
                ))}
              </div>
            </Field>

            <div className="grid grid-cols-1 gap-[var(--space-lg)] md:grid-cols-2">
              <Field name="category" label="Category" {...field('category')}><Select name="category" value={values.category} options={CATEGORIES} /></Field>
              <Field name="duration" label="Estimated duration" {...field('duration')}><Select name="duration" value={values.duration} options={DURATIONS} /></Field>
              <Field name="location" label="Location" {...field('location')}><Select name="location" value={values.location} options={LOCATIONS} /></Field>
              <Field name="asset" label="Asset" {...field('asset')}><Select name="asset" value={values.asset} options={ASSETS.map((a) => a.name)} /></Field>
              <Field name="assignee" label="Assigned to" {...field('assignee')}><Select name="assignee" value={values.assignee} options={ASSIGNEES} /></Field>
              <Field name="dueDate" label="Due date" {...field('dueDate')}>
                <input id="wo-dueDate" type="date" value={values.dueDate} onChange={(e) => woDraft.setField('dueDate', e.target.value)} className={INPUT} />
              </Field>
            </div>

            <div className="flex flex-col gap-[var(--space-xs)]">
              <span className={LABEL}>Images</span>
              <button type="button" className="flex h-20 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-dashed border-[var(--color-border-neutral-hover)] bg-transparent text-[length:var(--font-size-sm)] text-[var(--color-accent-9)]"><ImagePlus size={16} aria-hidden />Add image</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const INPUT = 'h-[var(--control-height-base)] w-full rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-[var(--space-md)] text-[length:var(--control-font-size-base)] text-[var(--color-neutral-12)] outline-none transition-[border-color,box-shadow] duration-[var(--duration-fast)] placeholder:text-[var(--color-neutral-7)] hover:border-[var(--color-accent-7)] focus:border-[var(--color-accent-7)] focus:shadow-[0_0_1px_3px_rgba(0,106,220,0.1)]'
const LABEL = 'text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-12)]'

function Select({ name, value, options }: { name: WOField; value: string; options: readonly string[] }) {
  return (
    <select id={`wo-${name}`} value={value} onChange={(e) => woDraft.setField(name, e.target.value)} className={`${INPUT} cursor-pointer ${value ? '' : 'text-[var(--color-neutral-7)]'}`}>
      <option value="">Select {FIELD_LABELS[name].toLowerCase()}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

/** A form field. While Lumen writes it, it glows; once Lumen has set it (and the user hasn't changed it), its label carries a small Lumen mark. */
function Field({ name, label, required, active, lumen, children }: { name: WOField; label: string; required?: boolean; active: boolean; lumen: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[var(--space-xs)]">
      <label htmlFor={`wo-${name}`} className={`${LABEL} flex items-center gap-1.5`}>
        <span>{label}{required && <span className="ml-0.5 text-[var(--color-error)]">*</span>}</span>
        {lumen && (
          <span className="lumen-tag-in inline-flex items-center gap-0.5 rounded-full px-1.5 py-px text-[11px] font-medium" style={{ color: LUMEN, background: `color-mix(in srgb, ${LUMEN} 9%, #fff)` }}>
            <Sparkles size={10} aria-hidden />Lumen
          </span>
        )}
      </label>
      <div className={`rounded-[var(--radius-xs)] ${active ? 'lumen-field-active' : ''}`}>{children}</div>
    </div>
  )
}

/** The way in to Lumen at the top of the form; once Lumen is helping, it says what Lumen is doing. */
function LumenBanner({ attached, working, filled }: { attached: boolean; working: boolean; filled: number }) {
  if (attached) {
    return (
      <div className="flex items-center gap-[var(--space-sm)] rounded-[var(--radius-sm)] px-[var(--space-md)] py-[var(--space-sm)] text-[length:var(--font-size-base)]" style={{ background: `color-mix(in srgb, ${LUMEN} 6%, #fff)`, color: 'var(--color-neutral-11)' }}>
        <span className={`h-2 w-2 shrink-0 rounded-full ${working ? 'lumen-dot-pulse' : ''}`} style={{ background: LUMEN }} />
        {working ? <span><span className="font-medium" style={{ color: LUMEN }}>Lumen</span> is filling in this form…</span>
          : filled > 0 ? <span><span className="font-medium" style={{ color: LUMEN }}>Lumen</span> filled in {filled} field{filled === 1 ? '' : 's'}. Review them, edit anything, or keep talking in the chat.</span>
          : <span><span className="font-medium" style={{ color: LUMEN }}>Lumen</span> can see this form. Describe the job in the chat.</span>}
      </div>
    )
  }
  return (
    <div className="lumen-cta flex items-center gap-[var(--space-md)] rounded-[var(--radius-md)] p-[var(--space-md)] pl-[var(--space-lg)]">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white" style={{ background: `linear-gradient(135deg, #3b00de, ${LUMEN})` }}><Sparkles size={16} aria-hidden /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[length:var(--font-size-base)] font-semibold text-[var(--color-neutral-12)]">Skip the form, just describe the problem</span>
        <span className="block text-[length:var(--font-size-sm)] text-[var(--color-neutral-9)]">Lumen will fill in the fields for you as you talk. You can still edit anything.</span>
      </span>
      <button
        type="button"
        onClick={() => woDraft.attachLumen()}
        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius-xs)] border-0 px-3 text-[length:var(--font-size-base)] font-medium text-white transition-[filter] duration-[var(--duration-fast)] hover:brightness-110"
        style={{ background: `linear-gradient(135deg, #3b00de, ${LUMEN})` }}
      >
        <Sparkles size={14} aria-hidden />Create with Lumen
      </button>
    </div>
  )
}
