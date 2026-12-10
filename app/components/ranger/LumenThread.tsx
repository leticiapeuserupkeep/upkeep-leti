'use client'

import { ArrowRight, BarChart3, Check, ClipboardList, LayoutGrid, ListChecks, Table2 } from 'lucide-react'
import { LumenChip } from '@/app/components/ranger/LumenDrawer'
import { NovaText, NovaThinking, UserBubble } from '@/app/components/onboarding/nova/NovaPrimitives'
import type { LumenMessage, LumenPanel } from '@/app/lib/lumen/conversation'

/** The messages of the ongoing Lumen conversation (see app/lib/lumen/conversation.ts). Chips under Lumen's last question send themselves. */
export function LumenThread({ messages, onPick, onOpenCard, activeCard }: { messages: LumenMessage[]; onPick: (text: string) => void; onOpenCard: (card: LumenPanel) => void; activeCard?: string }) {
  return (
    <div className="flex flex-col gap-[var(--space-md)] px-[var(--space-lg)] py-[var(--space-md)]">
      {messages.map((m) => (
        <div key={m.id} className="nova-enter flex flex-col gap-[var(--space-sm)]">
          {m.kind === 'lumen' && <NovaText text={m.text} />}
          {m.kind === 'lumen' && m.chips && m.chips.length > 0 && (
            <div className="flex flex-wrap gap-[var(--space-xs)]">
              {m.chips.map((c) => <LumenChip key={c} onClick={() => onPick(c)}>{c}</LumenChip>)}
            </div>
          )}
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
