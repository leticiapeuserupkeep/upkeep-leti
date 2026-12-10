'use client'

import { COMPANY_SIZES } from '@/app/lib/onboarding/nova-onboarding-data'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { Building2, MapPin, Box, Users, FileText, Check, Plus, ChevronDown, ArrowRight, Loader2, Pencil, type LucideIcon } from 'lucide-react'
import type { SetupCounts } from '@/app/lib/onboarding/setup-store'
import { Button } from '@/app/components/ui/Button'
import { TextInput } from '@/app/components/ui/TextInput'
import { SearchableSelect } from '@/app/components/ui/SearchableSelect'

type Key = keyof SetupCounts

/** Each step and what it's for, so a new user knows why it matters. */
/** `hint` is the short line under each title in the compact (V2) panel. */
const ITEMS: { key: Key; label: string; description: string; hint: string; icon: LucideIcon }[] = [
  { key: 'locations', label: 'Locations', description: 'Add where your team works to organize maintenance by location.', hint: 'Organize where your team works', icon: MapPin },
  { key: 'assets', label: 'Assets', description: 'Add your equipment to start tracking and maintaining it.', hint: 'Track the equipment you maintain', icon: Box },
  { key: 'team', label: 'Team', description: 'People who do and request the work', hint: 'Bring your team into UpKeep', icon: Users },
  { key: 'workOrders', label: 'Work Orders', description: 'Add your first job to start managing maintenance.', hint: 'Start managing maintenance work', icon: FileText },
]

/** The setup guide: one row per step, each clearly done or not, with the
 * next one highlighted. Counts update as Nova adds things, and filled steps
 * open to show what was added. */
export function SetupChecklistPanel({ headerTargetId, onAccountIncomplete, accountLocked = false, title = 'Set up your account', subtitle = 'Complete these steps here, or answer Nova’s questions as you go.', className, headerAction, accountDone, accountRows, accountLoading = false, accountDetails, accountSubmitLabel = 'Save', accountOpenByDefault = false, industryOptions, onSaveAccount, gmailConnected, onConnectGmail, counts, items, pending = [], onAdd, onView, children, activeStep, accountProgress, building, compact = false }: {
  title?: string
  subtitle?: string
  /** Replaces the default container styles. */
  className?: string
  /** A button beside the title, e.g. to bring Nova back. */
  headerAction?: ReactNode
  /** Checks off once the user confirms what Nova found about the company. */
  accountDone: boolean
  /** Nova is finishing the account in chat: show the summary, not the form. */
  accountLocked?: boolean
  /** "Confirm & continue" pressed with fields missing. */
  onAccountIncomplete?: (draft: AccountDetails, missing: (keyof AccountDetails)[]) => void
  /** Render the title and progress bar into this element instead of on top. */
  headerTargetId?: string
  /** What's known so far — role, industry, company — added as the user answers. */
  accountRows: { label: string; value: string }[]
  /** The user has started answering but the account isn't confirmed yet. */
  accountLoading?: boolean
  /** Pre-fills the account form. */
  accountDetails: AccountDetails
  industryOptions: string[]
  onSaveAccount: (details: AccountDetails) => void
  /** The Account form's submit button ("Start setup" before Nova has begun). */
  accountSubmitLabel?: string
  /** Show the Account form open on arrival. */
  accountOpenByDefault?: boolean
  gmailConnected: boolean
  onConnectGmail: () => void
  counts: SetupCounts
  /** Names of what's been added, per step. */
  items: Record<Key, string[]>
  /** Steps Nova is adding to right now. */
  pending?: Key[]
  onAdd: (key: Key) => void
  onView: (key: Key) => void
  /** Extra content under the checklist, e.g. Nova's recommendations. */
  children?: ReactNode
  /** The step Nova is walking the user through — focus follows it. */
  activeStep?: Key
  /** Nova is filling the account in (0–1) — its ring fills as it goes. */
  accountProgress?: number
  /** The step Nova is adding to right now, counting up as items land. */
  building?: Key
  /** A narrow side column: each step shows its title only. */
  compact?: boolean
}) {
  // Accordion: at most one step open; nothing opens on its own.
  const [openStep, setOpenStep] = useState<string | null>(accountOpenByDefault ? 'account' : null)

  // Focus follows the step Nova is on (Locations → Assets → Team), and lets go
  // once Nova moves past them — unless the user is typing somewhere else.
  const panelRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const id = window.setTimeout(() => {
      const panel = panelRef.current
      const current = document.activeElement
      const ours = !current || current === document.body || Boolean(panel?.contains(current))
      if (!panel || !ours) return
      const next = activeStep ? panel.querySelector<HTMLElement>(`[data-step="${activeStep}"]`) : null
      if (!next) {
        if (current instanceof HTMLElement && panel.contains(current)) current.blur()
        return
      }
      next.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      next.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    }, 400)
    return () => window.clearTimeout(id)
  }, [activeStep])

  // V2 (compact) leaves the team out: invites come once the workspace is set up.
  const steps = compact ? ITEMS.filter(i => i.key !== 'team') : ITEMS
  const done = (accountDone ? 1 : 0) + steps.filter(i => counts[i.key] > 0).length
  // While the account is being filled in, the bar moves with it (each field is
  // a share of that first step); the count only ticks once it's set up.
  const [accountFill, setAccountFill] = useState(0)
  const barDone = done + (accountDone ? 0 : accountProgress ?? accountFill)
  const total = steps.length + 1
  // No step is singled out as "next" — the user may be answering Nova in the
  // chat or working here, so each step just shows done or not.
  const next: string | undefined = undefined

  // The title and bar can live elsewhere on the page (e.g. above the welcome).
  const [headerTarget, setHeaderTarget] = useState<HTMLElement | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (headerTargetId) setHeaderTarget(document.getElementById(headerTargetId))
  }, [headerTargetId])
  const header = (
    <div className="flex flex-col gap-0.5 px-1" data-stagger style={{ '--base': '450ms', '--i': 0 } as React.CSSProperties}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[length:var(--font-size-md)] font-semibold text-[var(--color-neutral-12)]">{title}</span>
          {subtitle && <span className="text-[length:var(--font-size-sm)] text-[var(--color-neutral-9)]">{subtitle}</span>}
        </div>
        {headerAction}
      </div>
      {/* Setup progress — fills smoothly as each step lands. */}
      <div className="mt-2 flex items-center gap-2">
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-neutral-3)]" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Setup progress">
          <span
            className="block h-full rounded-full bg-[var(--color-accent-9)] transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${(barDone / total) * 100}%` }}
          />
        </span>
        {/* Compact panel: the bar alone; each step shows its own check. */}
        {!compact && <span className="text-[length:var(--font-size-xs)] font-medium tabular-nums text-[var(--color-neutral-9)]">{done}/{total}</span>}
      </div>
    </div>
  )

  return (
    <aside ref={panelRef} className={className ?? 'flex w-[300px] shrink-0 flex-col gap-[var(--space-md)] overflow-y-auto rounded-[var(--radius-legacy-3xl)] bg-[var(--surface-primary)] p-[var(--space-lg)]'}>
      {!headerTargetId && header}
      {headerTarget && createPortal(header, headerTarget)}

      <div className="flex flex-col gap-4" data-stagger style={{ '--base': '450ms', '--i': 1 } as React.CSSProperties}>
        <AccountStep
          expanded={openStep === 'account'}
          onExpand={() => setOpenStep('account')}
          onFillChange={setAccountFill}
          onIncomplete={onAccountIncomplete}
          locked={accountLocked}
          done={accountDone}
          active={next === 'account'}
          loading={accountLoading}
          rows={accountRows}
          details={accountDetails}
          industryOptions={industryOptions}
          onSave={onSaveAccount}
          submitLabel={accountSubmitLabel}
          openByDefault={accountOpenByDefault}
          progress={accountProgress}
          compact={compact}
        />
        {/* The other steps wait, faded, until the account is set up — in the
            compact panel only the empty ones: what Nova already added stays clear. */}
        <div inert={!accountDone && !compact} className={`flex flex-col gap-4 transition-opacity duration-500 ${accountDone || compact ? 'opacity-100' : 'opacity-60'}`}>
          {steps.map((item, i) => {
            const waiting = compact && !accountDone && counts[item.key] === 0
            return (
            <div key={item.key} inert={waiting} className={`transition-opacity duration-500 ${waiting ? 'opacity-60' : 'opacity-100'}`}>
            <ListStep
              key={item.key}
              step={item.key}
              open={openStep === item.key}
              // One step open at a time: opening this folds the previous one.
              onToggle={() => setOpenStep(o => (o === item.key ? null : item.key))}
              label={item.label}
              description={compact ? item.hint : item.description}
              icon={item.icon}
              active={next === item.key}
              last={i === steps.length - 1}
              value={counts[item.key]}
              added={items[item.key]}
              loading={pending.includes(item.key)}
              building={building === item.key}
              compact={compact}
              // The team comes from Gmail — connect it first, from this step.
              connectGmail={item.key === 'team' && !gmailConnected ? onConnectGmail : undefined}
              onAdd={() => onAdd(item.key)}
              onView={() => onView(item.key)}
            />
            </div>
            )
          })}
        </div>
      </div>

      {children}
    </aside>
  )
}

/** Done: a filled blue check. Next up: an arrow to start it. Otherwise an empty circle. */
function StepStatus({ done, active, onGo, label }: { done: boolean; active: boolean; onGo?: () => void; label: string }) {
  if (done) {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-9)] text-white" style={{ animation: 'checkPop 0.45s var(--ease-default)' }} aria-label="Done">
        <Check size={13} strokeWidth={3} />
      </span>
    )
  }
  if (active && onGo) {
    return (
      <button type="button" onClick={onGo} aria-label={label} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-9)] text-white transition-colors hover:bg-[var(--color-accent-10)] cursor-pointer">
        <ArrowRight size={14} />
      </button>
    )
  }
  // Steps with their own Add / Connect button don't need an empty circle too.
  if (onGo) return null
  return <span className="h-6 w-6 shrink-0 rounded-full border-[1.5px] border-[var(--color-neutral-6)]" aria-label="Not done yet" />
}

/** Each step is its own card. */
function StepRow({ step, working = false, glow = false, children }: { step?: string; active?: boolean; last?: boolean; working?: boolean; glow?: boolean; children: ReactNode }) {
  // The first step before setup starts: Nova's prompt-box look — animated
  // pink→blue border and its moving glow.
  if (glow) {
    return (
      <div data-step={step} className="nova-glow nova-glow-on rounded-[var(--radius-sm)]">
        <div className="flex flex-col overflow-hidden rounded-[calc(var(--radius-sm)-1px)] bg-[var(--surface-primary)]">{children}</div>
      </div>
    )
  }
  return (
    // No border at rest; a light blue edge and lift on hover. While something
    // inside has focus it gets Nova's animated border and glow; while Nova is
    // working on it, a blue border.
    <div
      data-step={step}
      className={`nova-focus-glow transition-[background-color,box-shadow] duration-300 hover:shadow-[0_6px_20px_-8px_rgba(31,45,92,0.18)] ${
        working ? 'bg-[var(--color-accent-9)]' : 'hover:bg-[var(--color-accent-3)]'
      }`}
    >
      <div className="flex flex-col overflow-hidden rounded-[calc(var(--radius-sm)-1px)] bg-[var(--surface-primary)]">{children}</div>
    </div>
  )
}

/** How much of a form is filled in — fills as each field is answered. */
function FillRing({ percent }: { percent: number }) {
  const r = 10.5
  const c = 2 * Math.PI * r
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center" role="img" aria-label={`${percent}% filled in`}>
      <svg width="24" height="24" viewBox="0 0 24 24" className="-rotate-90">
        <circle cx="12" cy="12" r={r} fill="none" stroke="var(--color-neutral-5)" strokeWidth="1.5" />
        <circle
          cx="12" cy="12" r={r} fill="none" stroke="var(--color-accent-9)" strokeWidth="2" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
    </span>
  )
}

function StepHeading({ icon: Icon, label, detail, done = false, small = false, neutral = false }: { icon: LucideIcon; label: string; detail?: ReactNode; done?: boolean; /** A small hint line under the title (compact panel). */ small?: boolean; /** Gray icon tile instead of blue (compact panel). */ neutral?: boolean }) {
  return (
    <>
      {/* Compact panel: a finished step swaps its gray icon for a blue check. */}
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-xs)] transition-colors duration-[var(--duration-normal)] ${neutral && !done ? 'bg-[var(--color-neutral-3)] text-[var(--color-neutral-10)]' : 'bg-[var(--color-accent-1)] text-[var(--color-accent-9)]'}`}>
        {neutral && done ? <Check size={17} className="nova-text-in" /> : <Icon size={17} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[length:var(--font-size-base)] font-semibold text-[var(--color-neutral-12)]">{label}</span>
        {detail && <span className={`${small ? 'text-[length:var(--font-size-sm)] leading-4' : 'text-[length:var(--font-size-base)] leading-5'} text-[var(--color-neutral-9)]`}>{detail}</span>}
      </span>
    </>
  )
}

/** Company and role — filled in row by row as the user answers Nova, with a
 * loader while it's in progress; editable once confirmed. */
export interface AccountDetails {
  role: string
  industry: string
  companyName: string
  companySize: string
}

/** A form field with its label on the left. */
function FieldRow({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] items-center gap-3">
      <label htmlFor={htmlFor} className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)]">{label}</label>
      {children}
    </div>
  )
}

function AccountStep({ expanded, onExpand, onFillChange, onIncomplete, locked = false, done, active, loading, rows, details, industryOptions, onSave, submitLabel = 'Save', openByDefault = false, progress, compact = false }: {
  /** Whether this is the panel's one open step. */
  expanded: boolean
  onExpand: () => void
  /** Share of the form filled in, 0–1. */
  onFillChange?: (fill: number) => void
  locked?: boolean
  /** Submitted with fields missing (they're marked in red too). */
  onIncomplete?: (draft: AccountDetails, missing: (keyof AccountDetails)[]) => void
  done: boolean
  active: boolean
  loading: boolean
  rows: { label: string; value: string }[]
  /** What's known so far — pre-fills the form. */
  details: AccountDetails
  industryOptions: string[]
  onSave: (details: AccountDetails) => void
  submitLabel?: string
  openByDefault?: boolean
  /** Nova is filling it in: shows how far along (0–1). */
  progress?: number
  compact?: boolean
}) {
  // Clicking the card opens the fields to fill in (or edit) by hand.
  const [editing, setEditing] = useState(openByDefault && !done)
  const [draft, setDraft] = useState(details)
  // Unsaved edits survive the card folding away when focus leaves it; only
  // an untouched draft picks up what Nova has learned since.
  const dirty = useRef(false)
  // Shown after a submit with fields missing; each fix clears its own red.
  const [showErrors, setShowErrors] = useState(false)
  const missing = (['companyName', 'companySize', 'industry'] as const).filter(k => !draft[k].trim())
  const fill = (3 - missing.length) / 3
  // Only while the form is open does it count toward the bar.
  useEffect(() => { onFillChange?.(editing ? fill : 0) }, [fill, editing, onFillChange])
  // Once confirmed the card folds to its header — the summary is a click away.
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [wasDone, setWasDone] = useState(done)
  if (done !== wasDone) {
    setWasDone(done)
    if (done) { setSummaryOpen(false); setEditing(false) }
  }
  // Nova took over (e.g. asking for the industry): leave edit mode.
  if (locked && editing) setEditing(false)
  // An answer given to Nova (e.g. the industry) fills the empty field here too.
  const [seenIndustry, setSeenIndustry] = useState(details.industry)
  if (details.industry !== seenIndustry) {
    setSeenIndustry(details.industry)
    if (details.industry && !draft.industry) setDraft(d => ({ ...d, industry: details.industry }))
  }
  const open = () => { if (!dirty.current) setDraft(details); setEditing(true); onExpand() }
  // Another step opened: fold this one (unsaved edits are kept).
  if (!expanded && (editing || summaryOpen)) {
    setEditing(false)
    setSummaryOpen(false)
  }
  const close = (keep: boolean) => {
    if (!keep) { dirty.current = false; setDraft(details) }
    setEditing(false)
  }
  const set = (key: keyof AccountDetails) => (value: string) => { dirty.current = true; setDraft(d => ({ ...d, [key]: value })) }
  // V2: the summary always lists every field, so what's missing shows as "—".
  const summaryRows = compact
    ? [
        { label: 'Company name', value: details.companyName || '—' },
        { label: 'Company size', value: details.companySize || '—' },
        { label: 'Industry', value: details.industry || '—' },
      ]
    : rows
  const toggleSummary = () => (summaryOpen ? setSummaryOpen(false) : (setSummaryOpen(true), onExpand()))

  // Focus leaving the card folds it. A dropdown's list lives in a portal, so
  // focus there (or on its way back to the field) still counts as inside.
  const cardRef = useRef<HTMLDivElement>(null)
  const onBlur = () => {
    window.setTimeout(() => {
      const el = document.activeElement
      if (cardRef.current?.contains(el)) return
      if (el?.closest('[data-radix-popper-content-wrapper]') || document.querySelector('[data-radix-popper-content-wrapper]')) return
      close(true)
    }, 150)
  }

  return (
    <StepRow step="account" active={editing} working={(loading || progress !== undefined) && !done} glow={!done && editing}>
      <div ref={cardRef} onBlur={onBlur} className="contents">
      <div className="flex items-center gap-3 px-[var(--space-md)] py-3">
        {/* Done: the header shows/hides the summary. Not yet: it opens the form. */}
        <button
          type="button"
          onClick={() => (editing ? close(true) : done || compact ? toggleSummary() : open())}
          aria-expanded={editing || ((done || compact) && summaryOpen)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
        >
          <StepHeading icon={Building2} label={compact ? 'Company details' : 'Your company details'} small={compact && !editing} neutral={compact} done={done} detail={compact && !editing ? 'Personalize your workspace' : !done && editing ? 'Does everything look right?' : 'Tell us about your company'} />
        </button>
        {(done || compact) && !editing && (
          <button type="button" onClick={open} className="inline-flex shrink-0 items-center gap-1 text-[length:var(--font-size-sm)] font-medium text-[var(--color-accent-9)] transition-colors hover:text-[var(--color-accent-10)] cursor-pointer">
            <Pencil size={12} /> Edit
          </button>
        )}
        {progress !== undefined && !done
          ? <FillRing percent={Math.round(progress * 100)} />
          : loading && !done
          ? <Loader2 size={18} className="shrink-0 animate-spin text-[var(--color-accent-9)]" aria-label="In progress" />
          : compact && !editing
            // V2: like the other steps — a chevron shows/hides the details.
            ? (
              <button
                type="button"
                onClick={toggleSummary}
                aria-expanded={summaryOpen}
                aria-label={`${summaryOpen ? 'Hide' : 'Show'} company details`}
                className="text-[var(--color-neutral-8)] cursor-pointer"
              >
                <ChevronDown size={16} className={`transition-transform duration-[var(--duration-normal)] ${summaryOpen ? 'rotate-180' : ''}`} />
              </button>
            )
          : done || !editing
            ? <StepStatus done={done} active={active} label="Confirm your account" />
            : <FillRing percent={Math.round(fill * 100)} />}
      </div>

      {/* Form and summary fold open/closed smoothly instead of popping. */}
      <div inert={!editing} className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${editing ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="min-h-0 overflow-hidden">
        <form
          onSubmit={e => {
            e.preventDefault()
            // Missing fields turn red instead of the button being disabled.
            if (missing.length) { setShowErrors(true); onIncomplete?.(draft, missing); return }
            setShowErrors(false)
            onSave(draft); dirty.current = false; setEditing(false)
          }}
          className="flex flex-col gap-3 border-t border-[var(--border-subtle)] px-[var(--space-md)] py-3"
        >
          <div className="flex flex-col gap-2.5">
            <FieldRow label="Company name" htmlFor="account-company-name">
              <TextInput id="account-company-name" value={draft.companyName} onChange={e => set('companyName')(e.target.value)} error={showErrors && missing.includes('companyName')} />
            </FieldRow>
            <FieldRow label="Company size" htmlFor="account-company-size">
              <SearchableSelect value={draft.companySize} onChange={set('companySize')} options={COMPANY_SIZES} error={showErrors && missing.includes('companySize')} />
            </FieldRow>
            <FieldRow label="Industry" htmlFor="account-industry">
              <SearchableSelect value={draft.industry} onChange={set('industry')} options={industryOptions} error={showErrors && missing.includes('industry')} />
            </FieldRow>
          </div>
          <div className="flex justify-end gap-2">
            {/* First time through there's nothing to cancel back to — just Start setup. */}
            {done && <Button type="button" variant="secondary" size="md" onClick={() => close(false)}>Cancel</Button>}
            {/* First time it's the page's main action: big and blue, always
                clickable — it points out what's missing. */}
            <Button
              type="submit"
              variant="primary"
              size={done ? 'md' : 'lg'}
              className={done ? '' : 'px-5'}
            >
              {submitLabel}
              {!done && <ArrowRight size={16} />}
            </Button>
          </div>
        </form>
        </div>
      </div>
      <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${!editing && summaryRows.length > 0 && (compact ? summaryOpen : !done || summaryOpen) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="min-h-0 overflow-hidden">
        <dl className="flex flex-col border-t border-[var(--border-subtle)] py-1">
          {summaryRows.map(row => (
            <div key={row.label} className="flex items-center justify-between gap-3 px-[var(--space-md)] py-1.5 nova-enter">
              <dt className="text-[length:var(--font-size-sm)] text-[var(--color-neutral-9)]">{row.label}</dt>
              <dd className={`truncate text-[length:var(--font-size-sm)] font-medium ${row.value === '—' ? 'text-[var(--color-neutral-7)]' : 'text-[var(--color-neutral-12)]'}`}>{row.value}</dd>
            </div>
          ))}
        </dl>
        </div>
      </div>
      </div>
    </StepRow>
  )
}

/** A step that collects things (locations, assets…). Empty, the arrow or Add
 * starts it; filled, it shows how many and opens to list them. When its count
 * goes up the row pops and a "+N" floats off it. */
function ListStep({ step, open, onToggle, label, description, icon, active, last, value, added, loading, building = false, compact = false, connectGmail, onAdd, onView }: {
  step: string
  open: boolean
  onToggle: () => void
  label: string
  description: string
  icon: LucideIcon
  active: boolean
  last: boolean
  value: number
  added: string[]
  loading: boolean
  /** Nova is adding to it right now: the count goes up, done comes after. */
  building?: boolean
  compact?: boolean
  /** Set when the step needs Gmail before anything can be added. */
  connectGmail?: () => void
  onAdd: () => void
  onView: () => void
}) {
  const previous = useRef(value)
  const [gain, setGain] = useState(0)
  // Keeps the newest item in view while Nova adds them one by one.
  const listRef = useRef<HTMLUListElement>(null)

  // Nova's count-up has its own calm animation — no "+1" floating off it.
  const buildingRef = useRef(building)
  useEffect(() => { buildingRef.current = building })
  useEffect(() => {
    const diff = value - previous.current
    previous.current = value
    if (diff <= 0 || buildingRef.current) return
    // Stays folded — the count tag says what landed; the user opens it.
    setGain(diff)
    const id = window.setTimeout(() => setGain(0), 1100)
    return () => window.clearTimeout(id)
  }, [value])

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [added.length])

  const filled = value > 0
  const celebrating = gain > 0

  return (
    <StepRow step={step} last={last} working={loading || building}>
      <div className="flex items-center gap-3 px-[var(--space-md)] py-3">
        <StepHeading
          small={compact}
          neutral={compact}
          icon={icon}
          label={label}
          done={filled}
          detail={compact ? description : connectGmail && !filled ? 'Connect Gmail or Outlook so Nova can find the people on your team' : description}
        />
        <span className="relative flex shrink-0 items-center gap-2">
          {/* While Nova adds: a loader; once it's done, the count fades in. */}
          {loading || building ? (
            <Loader2 size={16} className="animate-spin text-[var(--color-accent-9)]" aria-label={`Adding ${label.toLowerCase()}`} />
          ) : filled ? (
            <>
            <span className={`inline-flex h-6 items-center rounded-full px-2 text-[length:var(--font-size-sm)] font-medium tabular-nums nova-text-in ${compact ? 'bg-[var(--color-neutral-3)] text-[var(--color-neutral-11)]' : 'bg-[var(--color-accent-1)] text-[var(--color-accent-9)]'}`}>
              {value} {compact && step === 'team' ? 'invited' : 'added'}
            </span>
            <button type="button" onClick={onToggle} aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} ${label.toLowerCase()}`} className="text-[var(--color-neutral-8)] cursor-pointer">
              <ChevronDown size={16} className={`transition-transform duration-[var(--duration-normal)] ${open ? 'rotate-180' : ''}`} />
            </button>
            </>
          ) : connectGmail ? (
            <button type="button" onClick={connectGmail} className="inline-flex h-6 items-center gap-1.5 rounded-[var(--radius-2xs)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-2 text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)] transition-colors hover:bg-[var(--color-neutral-2)] cursor-pointer">
              <Image src="/images/integrations/gmail.svg" alt="" width={12} height={12} /><Image src="/images/integrations/outlook.svg" alt="" width={12} height={12} /> Connect email
            </button>
          ) : !active ? (
            <button type="button" onClick={onAdd} className="inline-flex h-6 items-center gap-1 rounded-[var(--radius-2xs)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-2 text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)] transition-colors hover:bg-[var(--color-neutral-2)] cursor-pointer">
              <Plus size={12} /> Add
            </button>
          ) : null}
          {celebrating && (
            <span className="pointer-events-none absolute -top-3 left-0" aria-hidden>
              <span className="block text-[length:var(--font-size-sm)] font-bold text-[var(--color-accent-9)]" style={{ animation: 'nova-float-up 1.1s var(--ease-default) forwards' }}>
                +{gain}
              </span>
            </span>
          )}
          {/* The side column (V2) lets the count say it's done — no check. */}
          {!loading && !building && !(connectGmail && !filled) && !(compact && filled) && (
            <StepStatus done={filled} active={active} onGo={onAdd} label={`Add ${label.toLowerCase()}`} />
          )}
        </span>
      </div>

      {filled && open && (
        <div className="flex flex-col border-t border-[var(--border-subtle)] nova-label-in">
          <ul ref={listRef} className="flex max-h-[204px] flex-col overflow-y-auto py-1">
            {added.map(name => (
              <li key={name} className="shrink-0 truncate px-[var(--space-md)] py-1.5 text-[length:var(--font-size-sm)] leading-5 text-[var(--color-neutral-11)] nova-enter">{name}</li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-[var(--space-md)] py-2">
            <button type="button" onClick={onView} className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-accent-9)] transition-colors hover:text-[var(--color-accent-10)] cursor-pointer">
              View all
            </button>
            <button type="button" onClick={onAdd} className="inline-flex items-center gap-1 text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)] transition-colors hover:text-[var(--color-neutral-12)] cursor-pointer">
              <Plus size={12} /> Add
            </button>
          </div>
        </div>
      )}
    </StepRow>
  )
}
