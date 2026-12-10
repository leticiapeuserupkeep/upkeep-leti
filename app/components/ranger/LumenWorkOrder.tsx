'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Bookmark, ChevronDown, CircleDashed, Copy, Flag, Image as ImageIcon, MoreHorizontal, Pencil, Play, Plus, SquareArrowOutUpRight, X } from 'lucide-react'
import { Button, IconButton, Switch } from '@/app/components/ui'
import { lumen, type LumenWorkOrderData } from '@/app/lib/lumen/conversation'

/**
 * A work order as it looks in the CMS (header with id, actions, status and timer; title; tabs; Details / Assignment / Images sections),
 * shown beside the chat when the user opens a work-order card. Placeholder data, like the other Lumen panels.
 */
const TABS = ['Details', 'Assignment', 'Images', 'Tasks', 'Time', 'Parts', 'Costs', 'Files', 'Links', 'Feedback', 'Activity']

/** The placeholder work order (the pure-chat flow); a work order made from the form passes its own fields. */
const PLACEHOLDER: Omit<LumenWorkOrderData, 'id'> = {
  title: 'Replace conveyor belt #3', description: 'Belt shows wear along the edge and is slipping under load. Replace the belt and check the tensioner before the next shift.',
  priority: 'High', category: 'Damage', location: 'Main Campus · Building A', asset: 'Conveyor #3', assignee: 'Unassigned',
  due: 'Dec 12, 2026 07:00 AM', duration: '2 h', createdBy: 'Lumen',
}
const FLAG: Record<string, string> = { High: 'text-[var(--color-danger)]', Medium: 'text-[var(--color-warning)]', Low: 'text-[var(--color-success)]', None: 'text-[var(--color-neutral-6)]' }

export function LumenWorkOrder({ id, data }: { id: string; data?: LumenWorkOrderData }) {
  const wo = data ?? PLACEHOLDER
  const created = data ? new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Dec 9, 2026 05:01 AM'
  const [tab, setTab] = useState('Details')
  const sections = useRef<Record<string, HTMLElement | null>>({})
  const go = (name: string) => { setTab(name); sections.current[name]?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-[var(--space-md)] border-b border-[var(--color-border-neutral-rest)] px-[var(--space-lg)] py-[var(--space-md)]">
        <IconButton label="Close work order" variant="ghost" size="md" onClick={() => lumen.closePanel()}><X size={16} aria-hidden /></IconButton>
        <span className="border-r border-[var(--color-border-neutral-rest)] pr-[var(--space-md)] text-[length:var(--font-size-md)] font-semibold text-[var(--color-text-default)]">{id}</span>
        <div className="flex-1" />
        <div className="flex items-center gap-[var(--space-sm)]">
          <IconButton label="Copy link" variant="secondary" size="md"><Copy size={14} aria-hidden /></IconButton>
          <IconButton label="Edit" variant="secondary" size="md"><Pencil size={14} aria-hidden /></IconButton>
          <IconButton label="Save" variant="secondary" size="md"><Bookmark size={14} aria-hidden /></IconButton>
          <IconButton label="More actions" variant="secondary" size="md"><MoreHorizontal size={14} aria-hidden /></IconButton>
        </div>
        <button type="button" className="flex h-8 min-w-[140px] cursor-pointer items-center gap-2 rounded-[var(--radius-xs)] border-0 bg-[var(--color-surface-neutral-soft-rest)] px-2 text-[length:var(--font-size-base)] text-[var(--color-text-default)]">
          <CircleDashed size={16} aria-hidden className="text-[var(--color-icon-muted)]" /><span className="flex-1 text-left">Open</span><ChevronDown size={14} aria-hidden className="text-[var(--color-icon-muted)]" />
        </button>
        <Button variant="primary" size="md"><Play size={14} aria-hidden fill="currentColor" />Start Timer</Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[1000px] flex-col px-[var(--space-lg)] pb-[var(--space-xl)] pt-[var(--space-lg)]">
          <h2 className="m-0 text-[length:var(--font-size-xl)] font-semibold text-[var(--color-text-default)]">{wo.title}</h2>
          <p className="m-0 mt-[var(--space-sm)] border-b border-[var(--color-border-neutral-rest)] pb-[var(--space-lg)] text-[length:var(--font-size-base)] text-[var(--color-text-muted)]">
            {wo.description || 'No description'}
          </p>

          <nav className="sticky top-0 z-10 -mx-[var(--space-lg)] flex gap-[var(--space-lg)] overflow-x-auto border-b border-[var(--color-border-neutral-rest)] bg-[var(--color-surface-panel)] px-[var(--space-lg)]" aria-label="Work order sections">
            {TABS.map((t) => (
              <button key={t} type="button" onClick={() => go(t)} aria-current={tab === t} className="-mb-px cursor-pointer whitespace-nowrap border-0 border-b-2 border-solid border-transparent bg-transparent py-3 text-[length:var(--font-size-base)] text-[var(--color-text-muted)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--color-text-default)] aria-[current=true]:border-[var(--color-accent-9)] aria-[current=true]:text-[var(--color-accent-9)]">{t}</button>
            ))}
          </nav>

          <Section name="Details" refs={sections}>
            <Rows>
              <Row label="Location">{wo.location ? <Link>{wo.location}</Link> : <span className="text-[var(--color-text-muted)]">None</span>}</Row>
              <Row label="Asset">{wo.asset ? <><Link>{wo.asset}</Link><Pill>Operational</Pill></> : <span className="text-[var(--color-text-muted)]">None</span>}</Row>
              <Row label="Priority"><Flag size={14} aria-hidden className={FLAG[wo.priority] ?? FLAG.None} fill="currentColor" /><span>{wo.priority}</span><ChevronDown size={12} aria-hidden className="text-[var(--color-icon-muted)]" /></Row>
              <Row label="Estimated duration"><span>{wo.duration || '—'}</span><ChevronDown size={12} aria-hidden className="text-[var(--color-icon-muted)]" /></Row>
              <Row label="Due date"><span>{wo.due || 'No due date'}</span><ChevronDown size={12} aria-hidden className="text-[var(--color-icon-muted)]" /></Row>
              <Row label="Created"><span>{created}</span><span className="text-[var(--color-text-muted)]">by</span><Link>Lumen</Link></Row>
              <Row label="Last updated"><span>{created}</span><span className="text-[var(--color-text-muted)]">by</span><Link>Lumen</Link></Row>
              <Row label="Closeout notes"><button type="button" className="flex h-6 cursor-pointer items-center gap-1 rounded-[var(--radius-2xs)] border-0 bg-[var(--color-surface-neutral-soft-rest)] px-2 text-[length:var(--font-size-sm)] text-[var(--color-text-default)]"><Plus size={12} aria-hidden />Add</button></Row>
            </Rows>
          </Section>

          <Section name="Assignment" refs={sections}>
            <Rows>
              <Row label="Primary"><Link>{wo.assignee}</Link><ChevronDown size={12} aria-hidden className="text-[var(--color-icon-muted)]" /></Row>
              <div className="flex flex-col gap-1 border-t border-dashed border-[var(--color-border-neutral-rest)] px-[var(--space-md)] py-3">
                <div className="flex items-center justify-between"><span className="text-[length:var(--font-size-sm)] font-medium uppercase tracking-[0.02em] text-[var(--color-text-muted)]">Provider portal</span><span className="flex items-center gap-2"><SquareArrowOutUpRight size={14} aria-hidden className="text-[var(--color-icon-muted)]" /><Switch checked={false} onCheckedChange={() => {}} size="sm" disabled aria-label="Provider portal" /></span></div>
                <p className="m-0 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">Provider Portal can only be turned on when at least one assigned worker is a provider or vendor.</p>
              </div>
            </Rows>
          </Section>

          <Section name="Images" refs={sections}>
            <button type="button" className="flex h-20 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-dashed border-[var(--color-border-neutral-hover)] bg-transparent text-[length:var(--font-size-sm)] text-[var(--color-accent-9)]"><ImageIcon size={16} aria-hidden />Add image</button>
          </Section>
        </div>
      </div>
    </div>
  )
}

function Section({ name, refs, children }: { name: string; refs: React.RefObject<Record<string, HTMLElement | null>>; children: ReactNode }) {
  return (
    <section ref={(el) => { refs.current[name] = el }} className="scroll-mt-14 pt-[var(--space-xl)]">
      <h3 className="m-0 mb-[var(--space-md)] text-[length:var(--font-size-lg)] font-semibold text-[var(--color-text-default)]">{name}</h3>
      {children}
    </section>
  )
}

function Rows({ children }: { children: ReactNode }) {
  return <div className="flex flex-col rounded-[var(--radius-md)] border border-[var(--color-border-neutral-rest)] bg-white [&>*+*]:border-t [&>*+*]:border-dashed [&>*+*]:border-[var(--color-border-neutral-rest)]">{children}</div>
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center gap-[var(--space-lg)] px-[var(--space-md)] py-2">
      <span className="w-[200px] shrink-0 text-[length:var(--font-size-sm)] font-medium uppercase tracking-[0.02em] text-[var(--color-text-muted)]">{label}</span>
      <span className="flex min-w-0 flex-1 items-center gap-2 text-[length:var(--font-size-base)] text-[var(--color-text-default)]">{children}</span>
    </div>
  )
}

const Link = ({ children }: { children: ReactNode }) => <span className="text-[var(--color-accent-9)]">{children}</span>
const Pill = ({ children }: { children: ReactNode }) => <span className="inline-flex h-6 items-center gap-1 rounded-[var(--radius-2xs)] border border-[var(--color-border-neutral-hover)] px-2 text-[length:var(--font-size-sm)] text-[var(--color-text-default)]">{children}<ChevronDown size={12} aria-hidden /></span>
