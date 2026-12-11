'use client'

import { useState } from 'react'
import { AlertCircle, ArrowRight, BarChart3, Check, CheckCircle2, ChevronDown, ClipboardList, Eye, FileWarning, Flag, ListFilter, Lightbulb, Send, ShoppingCart, ScrollText, LayoutGrid, ListChecks, Loader2, LogOut, Table2 } from 'lucide-react'
import { LumenChip } from '@/app/components/ranger/LumenDrawer'
import { LumenDraftCard } from '@/app/components/work-orders/LumenDraftCard'
import { LumenPRCard } from '@/app/components/procurement/LumenPRCard'
import { lumen } from '@/app/lib/lumen/conversation'
import { NovaText, NovaThinking, UserBubble } from '@/app/components/onboarding/nova/NovaPrimitives'
import type { LumenLinkIcon, LumenMessage, LumenPanel } from '@/app/lib/lumen/conversation'
import type { WorkOrderFilter } from '@/app/lib/workOrders'

/** The messages of the ongoing Lumen conversation (see app/lib/lumen/conversation.ts). Chips under Lumen's last question send themselves. */
export function LumenThread({ messages, onPick, onOpenCard, onOpenList, activeCard }: { messages: LumenMessage[]; onPick: (text: string) => void; onOpenCard: (card: LumenPanel) => void; onOpenList?: (filter: WorkOrderFilter) => void; activeCard?: string }) {
  return (
    <div className="flex flex-col gap-[var(--space-md)] px-[var(--space-lg)] py-[var(--space-md)]">
      {messages.map((m) => (
        <div key={m.id} className="nova-enter flex flex-col gap-[var(--space-sm)]">
          {m.kind === 'lumen' && <NovaText text={m.text} />}
          {m.kind === 'lumen' && m.buttons && m.buttons.length > 0 && (
            <div className="flex flex-wrap gap-[var(--space-xs)]">
              {m.buttons.map((b, i) => (
                <button key={b} type="button" onClick={() => onPick(b)} className={`h-9 cursor-pointer rounded-[var(--radius-xs)] px-3 text-[length:var(--font-size-base)] font-medium transition-colors duration-[var(--duration-fast)] ${i === 0 ? 'border-0 bg-[var(--color-accent-9)] text-white hover:bg-[var(--color-accent-10)]' : 'border border-[var(--color-border-neutral-hover)] bg-transparent text-[var(--color-text-default)] hover:bg-[var(--color-surface-neutral-soft-rest)]'}`}>
                  {i === 0 && <Check size={14} aria-hidden className="-ml-0.5 mr-1 inline align-[-2px]" />}{b}
                </button>
              ))}
            </div>
          )}
          {m.kind === 'lumen' && m.chips && m.chips.length > 0 && (
            <div className="flex flex-wrap gap-[var(--space-xs)]">
              {m.chips.map((c) => <LumenChip key={c} onClick={() => onPick(c)}>{c}</LumenChip>)}
            </div>
          )}
          {m.kind === 'context' && <ContextLine text={m.text} icon={m.icon} />}
          {m.kind === 'draft' && <LumenDraftCard />}
          {m.kind === 'pr-draft' && <LumenPRCard />}
          {m.kind === 'link' && <LumenLinkCard m={m} />}
          {m.kind === 'list' && <LumenListCard title={m.title} items={m.items} onOpen={() => onOpenList?.(m.filter)} />}
          {m.kind === 'activity' && <ActivityLog title={m.title} steps={m.steps} running={m.running} />}
          {m.kind === 'user' && <UserBubble>{m.text}</UserBubble>}
          {m.kind === 'thinking' && <NovaThinking labels={['Reading your request…', 'Working on it…']} />}
          {m.kind === 'card' && <LumenResultCard card={m.panel} active={activeCard === m.panel.title} onOpen={() => onOpenCard(m.panel)} />}
          {m.kind === 'done' && (
            <span className="flex items-start gap-1.5 text-[length:var(--font-size-base)] text-[var(--color-neutral-11)]">
              <Check size={16} className="mt-0.5 shrink-0 text-[var(--color-success)]" />
              <span>{m.label}: <span className="font-semibold">{m.text}</span></span>
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

const LINK_ICON: Record<LumenLinkIcon, typeof ArrowRight> = { request: ShoppingCart, quotes: Send, insights: Lightbulb, invoice: FileWarning, list: ListFilter, po: ScrollText }

/** Something Lumen made that has a page behind it: a short summary here; clicking it shows it in depth on the right (its action). */
function LumenLinkCard({ m }: { m: Extract<LumenMessage, { kind: 'link' }> }) {
  const tone = TONES[m.tone ?? 'brand'].fg
  const Icon = LINK_ICON[m.icon]
  return (
    <button type="button" onClick={() => lumen.runAction(m.action)} aria-label={`Open ${m.title}`} className="lumen-card group flex w-full cursor-pointer flex-col rounded-[var(--radius-sm)] text-left active:scale-[0.995]">
      <span className="flex items-center gap-[var(--space-sm)] p-[var(--space-md)] pb-[var(--space-sm)]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)]" style={{ background: `color-mix(in srgb, ${tone} 13%, #fff)`, color: tone }}><Icon size={16} aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[length:var(--font-size-base)] font-semibold leading-5 text-[var(--color-text-default)]">{m.title}</span>
          {m.subtitle && <span className="block truncate text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{m.subtitle}</span>}
        </span>
        <ArrowRight size={16} aria-hidden className="shrink-0 text-[var(--color-text-default)] transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5" />
      </span>
      {m.rows && m.rows.length > 0 && (
        <span className="flex max-h-[196px] flex-col overflow-y-auto border-t border-[var(--color-border-neutral-rest)]">
          {m.rows.map((r) => (
            <span key={r.label} className="flex items-start gap-[var(--space-sm)] border-b border-[var(--color-border-neutral-rest)] px-[var(--space-md)] py-1.5 text-[length:var(--font-size-sm)] last:border-b-0">
              {r.tone === 'ok' ? <CheckCircle2 size={13} aria-hidden className="mt-[3px] shrink-0 text-[var(--color-success)]" />
                : r.tone ? <AlertCircle size={13} aria-hidden className="mt-[3px] shrink-0" style={{ color: TONES.warning.fg }} />
                : <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-neutral-7)]" aria-hidden />}
              <span className="min-w-0 flex-1 text-[var(--color-text-default)]">{r.label}</span>
              {r.value && <span className="max-w-[45%] shrink-0 text-right text-[12px] leading-5 text-[var(--color-text-muted)]">{r.value}</span>}
            </span>
          ))}
        </span>
      )}
    </button>
  )
}

const PRIORITY_FLAG: Record<string, string> = { High: 'var(--color-error)', Medium: 'var(--color-warning)', Low: 'var(--color-success)', None: 'var(--color-neutral-6)' }

/** Work orders answering a question, listed inline (scrolls past ~5). Clicking it opens the Work Orders list with the same filter. */
function LumenListCard({ title, items, onOpen }: { title: string; items: Array<{ number: string; title: string; status: string; priority: string; due?: string }>; onOpen: () => void }) {
  return (
    <div className="lumen-card group flex w-full flex-col rounded-[var(--radius-sm)] text-left">
      <button type="button" onClick={onOpen} aria-label={`Open ${title} in Work Orders`} className="flex cursor-pointer items-center gap-[var(--space-sm)] p-[var(--space-md)] pb-[var(--space-sm)] text-left">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)]" style={{ background: 'color-mix(in srgb, #710bff 12%, #fff)', color: '#710bff' }}><ListFilter size={16} aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[length:var(--font-size-base)] font-semibold text-[var(--color-text-default)]">{title}</span>
          <span className="block truncate text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{items.length} work order{items.length === 1 ? '' : 's'} · open in Work Orders</span>
        </span>
        <ArrowRight size={16} aria-hidden className="shrink-0 text-[var(--color-text-default)] transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5" />
      </button>
      <ul className="m-0 max-h-[196px] list-none overflow-y-auto border-t border-[var(--color-border-neutral-rest)] p-0">
        {items.map((wo) => (
          <li key={wo.number}>
            <button type="button" onClick={onOpen} className="flex w-full cursor-pointer items-center gap-[var(--space-sm)] border-b border-[var(--color-border-neutral-rest)] px-[var(--space-md)] py-2 text-left last:border-b-0 hover:bg-[var(--color-surface-neutral-soft-rest)]">
              <Flag size={12} aria-label={`${wo.priority} priority`} fill="currentColor" className="shrink-0" style={{ color: PRIORITY_FLAG[wo.priority] ?? PRIORITY_FLAG.None }} />
              <span className="w-8 shrink-0 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">#{wo.number}</span>
              <span className="min-w-0 flex-1 truncate text-[length:var(--font-size-sm)] text-[var(--color-text-default)]">{wo.title}</span>
              {wo.due && <span className="shrink-0 text-[12px] text-[var(--color-text-muted)]">{wo.due.replace(/, \d{4}$/, '')}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** What Lumen can see, as a quiet divider (like Claude's "Ran a command" lines). */
function ContextLine({ text, icon }: { text: string; icon: 'view' | 'leave' }) {
  const Icon = icon === 'view' ? Eye : LogOut
  return (
    <div className="flex items-center gap-[var(--space-sm)] py-1 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
      <span className="h-px flex-1 bg-[var(--color-border-neutral-rest)]" />
      <span className="inline-flex items-center gap-1.5"><Icon size={13} aria-hidden />{text}</span>
      <span className="h-px flex-1 bg-[var(--color-border-neutral-rest)]" />
    </div>
  )
}

/** Lumen's work on the page, step by step. Open while it runs; afterwards a one-line summary that expands. */
function ActivityLog({ title, steps, running }: { title: string; steps: Array<{ label: string; value: string }>; running: boolean }) {
  const [expanded, setExpanded] = useState(true)
  const showSteps = running || expanded
  return (
    <div className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border-neutral-rest)] bg-[var(--color-surface-neutral-soft-rest)]">
      <button type="button" onClick={() => !running && setExpanded((e) => !e)} aria-expanded={showSteps} className="flex w-full cursor-pointer items-center gap-[var(--space-sm)] border-0 bg-transparent px-[var(--space-md)] py-2 text-left text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-default)]">
        {running ? <Loader2 size={14} aria-hidden className="animate-spin text-[#710bff]" /> : <Check size={14} aria-hidden className="text-[var(--color-success)]" />}
        <span className="flex-1">{title}</span>
        {!running && <ChevronDown size={14} aria-hidden className={`text-[var(--color-icon-muted)] transition-transform duration-[var(--duration-fast)] ${showSteps ? 'rotate-180' : ''}`} />}
      </button>
      {showSteps && steps.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1 border-t border-[var(--color-border-neutral-rest)] px-[var(--space-md)] py-2">
          {steps.map((s) => (
            <li key={s.label} className="nova-enter flex items-baseline gap-2 text-[length:var(--font-size-sm)]">
              <span className="w-[112px] shrink-0 text-[var(--color-text-muted)]">{s.label}</span>
              <span className="min-w-0 flex-1 truncate text-[var(--color-text-default)]">{s.value}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** A card's signal colour (Ranger's rule: red = overdue, yellow = at risk, purple = done / live): `fg` for marks and text, `ink` for text on the tint. */
const TONES = {
  danger: { fg: 'var(--color-danger, #e03131)' },
  warning: { fg: '#f08c00' },
  brand: { fg: '#710bff' },
} as const

const CARD_ICON = { artifact: Table2, app: LayoutGrid, 'work-order': ClipboardList } as const
const CARD_KIND = { artifact: 'Artifact', app: 'App', 'work-order': 'Work order' } as const

/** A minimized preview of something Lumen made. It opens full-size beside the chat on click, the way a Claude artifact does. */
function LumenResultCard({ card, active, onOpen }: { card: LumenPanel; active: boolean; onOpen: () => void }) {
  const tone = TONES[card.tone ?? 'brand'].fg
  const Icon = card.kind === 'artifact' ? (card.variant === 'chart' ? BarChart3 : card.variant === 'stats' ? ListChecks : Table2) : CARD_ICON[card.kind]
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${card.title}`}
      aria-pressed={active}
      className="lumen-card group flex w-full cursor-pointer flex-col gap-[var(--space-sm)] rounded-[var(--radius-sm)] p-[var(--space-md)] text-left active:scale-[0.995]"
    >
      <span className="flex items-center gap-[var(--space-sm)]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)]" style={{ background: `color-mix(in srgb, ${tone} 14%, #fff)`, color: tone }}><Icon size={16} aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[length:var(--font-size-base)] font-semibold text-[var(--color-text-default)]">{card.title}</span>
          <span className="block truncate text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{card.subtitle ?? CARD_KIND[card.kind]}</span>
        </span>
        <ArrowRight size={16} aria-hidden className="shrink-0 text-[var(--color-text-default)] transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5" />
      </span>
      <CardPreview card={card} tone={tone} />
    </button>
  )
}

/** What the card shows of its content: a list as a stack (the first item in focus, the next ones smaller beneath it), a chart as bars, numbers as tiles. */
function CardPreview({ card, tone }: { card: LumenPanel; tone: string }) {
  const line = 'h-2 rounded-full bg-[var(--color-surface-neutral-soft-rest)]'
  const items = card.items ?? []
  if (card.kind === 'artifact' && card.variant === 'chart') {
    const max = Math.max(...items.map((i) => Number(i.meta)), 1)
    return (
      <span aria-hidden className="flex h-14 items-end gap-[var(--space-xs)]">
        {items.map((i) => <span key={i.title} className="flex-1 rounded-t-[var(--radius-2xs)]" style={{ background: `color-mix(in srgb, ${tone} ${60 + Math.round((Number(i.meta) / max) * 40)}%, #fff)`, height: `${Math.max(12, (Number(i.meta) / max) * 100)}%` }} />)}
      </span>
    )
  }
  if (card.kind === 'artifact' && card.variant === 'stats') {
    return (
      <span aria-hidden className="grid grid-cols-3 gap-[var(--space-xs)]">
        {items.map((i) => (
          <span key={i.title} className="flex flex-col rounded-[var(--radius-xs)] bg-[var(--color-surface-neutral-soft-rest)] px-2 py-1.5">
            <span className="text-[length:var(--font-size-lg)] font-semibold leading-6" style={{ color: tone }}>{i.meta}</span>
            <span className="truncate text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{i.title}</span>
          </span>
        ))}
      </span>
    )
  }
  if (card.kind === 'artifact') {
    const [first, ...rest] = items
    return (
      <span aria-hidden className="flex flex-col items-center">
        {first && (
          <span className="z-[3] flex w-full flex-col rounded-[var(--radius-xs)] border border-l-[3px] border-solid border-[var(--color-border-neutral-rest)] bg-white px-3 py-2 shadow-sm" style={{ borderLeftColor: tone }}>
            <span className="truncate text-[length:var(--font-size-base)] font-medium text-[var(--color-text-default)]">{first.title}</span>
            <span className="truncate text-[length:var(--font-size-sm)]" style={{ color: tone }}>{first.meta}</span>
          </span>
        )}
        {rest.slice(0, 2).map((r, i) => (
          <span key={r.title} className="-mt-1 flex flex-col rounded-b-[var(--radius-xs)] border border-t-0 border-solid border-[var(--color-border-neutral-rest)] bg-[var(--color-surface-neutral-soft-rest)] px-3 pb-1 pt-2" style={{ width: `${92 - i * 8}%`, zIndex: 2 - i, opacity: 1 - i * 0.35 }}>
            <span className="truncate text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">{r.title}</span>
          </span>
        ))}
      </span>
    )
  }
  if (card.kind === 'app') {
    return (
      <span aria-hidden className="flex flex-col gap-[var(--space-xs)]">
        <span className="grid grid-cols-3 gap-[var(--space-xs)]">{[0, 1, 2].map((i) => <span key={i} className="h-8 rounded-[var(--radius-2xs)] bg-[var(--color-surface-neutral-soft-rest)]" />)}</span>
        <span className={`${line} w-full`} /><span className={`${line} w-2/3`} />
      </span>
    )
  }
  return (
    <span aria-hidden className="flex flex-col gap-[var(--space-xs)]">
      <span className="flex items-center gap-[var(--space-xs)]"><span className="h-2 w-12 rounded-full bg-[var(--color-warning)] opacity-60" /><span className={`${line} w-16`} /></span>
      <span className={`${line} w-full`} /><span className={`${line} w-3/4`} />
    </span>
  )
}
