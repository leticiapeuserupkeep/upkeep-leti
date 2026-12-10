'use client'

import { useState, type CSSProperties } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import * as Collapsible from '@radix-ui/react-collapsible'
import { MessageCircle, ChevronUp, MoreHorizontal, ListChecks, Layers, Workflow } from 'lucide-react'
import { BadgeDot, Button, IconButton } from 'design-system/components/atoms'
import { lumen, useLumenConversation } from '@/app/lib/lumen/conversation'
import { LumenBot } from '@/app/components/ranger/LumenDrawer'
import {
  RANGER_CHAT_PATH, RANGER_NAV_PICK_EVENT, sendRangerCommand, useRangerNav,
  type RangerCommand,
} from '@/app/lib/ranger/bridge'

/** Rows shown before "More", as in Ranger's own sidebar. */
const LIST_LIMIT = 5

/** A sidebar row: the DS Button, full width and left-aligned (it centers by default). */
const ROW_STYLE: React.CSSProperties = { width: '100%', justifyContent: 'flex-start' }
/** List rows (chats, apps, tasks): 8px padding all round, 12px between the dot or icon and the label. No fixed or max height — the label sets it. */
const SUB_ROW_STYLE: React.CSSProperties = {
  ...ROW_STYLE,
  paddingBlock: 'var(--space-xs)',
  paddingInline: 'var(--space-xs)',
  gap: 'var(--space-sm)',
  height: 'auto',
  maxHeight: 'none',
}

/**
 * The chat bubble at the left of Ask Lumen: two stacked copies, a gray one and a blue-to-violet one (an SVG gradient, since currentColor
 * can't carry one) that fades in on hover / selected (see .ask-lumen in globals.css).
 */
function AskLumenIcon() {
  const common = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
  const d = 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z'
  return (
    <span className="ask-lumen__icon-wrap" style={{ ['--ask-lumen-gradient' as string]: 'url(#ask-lumen-arrow)' }}>
      <svg {...common} stroke="currentColor"><path d={d} /></svg>
      <svg {...common}>
        <defs>
          <linearGradient id="ask-lumen-arrow" x1="0" y1="0" x2="24" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0.427" stopColor="#0021dc" />
            <stop offset="0.979" stopColor="#8d0bff" />
          </linearGradient>
        </defs>
        <path d={d} />
      </svg>
    </span>
  )
}

/** The Recent conversations section is hidden for now; flip to bring it back. */
const SHOW_RECENT = false

/**
 * Ask Lumen: the permanent entry to the one ongoing conversation, fixed at the top of the sidebar (outside the scrolling menu, so it is
 * always visible). The first time it opens the full-page Chat (nothing to collapse back to); after that it opens or hides the drawer.
 */
export function AskLumenButton({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname()
  const router = useRouter()
  const { open } = useLumenConversation()
  const showing = open || pathname === '/chat'
  const [wave, setWave] = useState(0)   // Lumen waves each time the pointer comes onto the button
  // On a section, Ask Lumen opens the chat drawer on the left; if it is already open (or this is the full-size Chat) there is nothing to do.
  const toggle = () => {
    if (pathname === '/chat' || open) return
    lumen.open()
  }
  if (collapsed) {
    return (
      <div className="flex justify-center py-2">
        <IconButton icon={<MessageCircle />} aria-label="Ask Lumen" tooltipSide="right" variant={open || pathname === '/chat' ? 'soft' : 'ghost'} intent="neutral" onClick={toggle} />
      </div>
    )
  }
  return (
    <div className="shrink-0 px-1 pb-2 pt-1">
      <div>
        <Button
          variant="outline"
          intent="neutral"
          size="md"
          leadingIcon={<AskLumenIcon />}
          trailingIcon={<span className="relative block h-[46px] w-[44px] shrink-0"><span className="pointer-events-none absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2"><LumenBot size={60} still noShadow wave={wave} /></span></span>}   // Figma: the chat icon first, Lumen at the right edge, inside the button
          className="ask-lumen [&>span:nth-child(2)]:flex-1 [&>span:nth-child(2)]:text-left"   // the label takes the row, so the arrow sits at the right edge
          onClick={toggle}
          onPointerEnter={() => setWave((n) => n + 1)}
          aria-pressed={showing}
          style={{ width: '100%', justifyContent: 'flex-start', position: 'relative', paddingBlock: 4, paddingInline: '16px 22px', gap: 12, height: 46, borderRadius: 'var(--radius-sm)' }}
        >
          <span className="ask-lumen__label block text-left">Ask Lumen</span>
        </Button>
      </div>
    </div>
  )
}

/**
 * Ranger in UpKeep's sidebar: New chat, Recent conversations (a section header like CORE), the app
 * list, and Tasks the same way (the ones created in the chat, or an empty state). Each pick opens
 * Ranger's chat at /ranger/chat and tells it what to show.
 */
export function RangerNav({ collapsed, staggerIndex }: { collapsed: boolean; staggerIndex: number }) {
  const pathname = usePathname()
  const router = useRouter()
  const nav = useRangerNav()
  const onRanger = pathname === RANGER_CHAT_PATH && nav.connected
  const [chatOpen, setChatOpen] = useState(true)
  const [appsOpen, setAppsOpen] = useState(true)
  const run = (command: RangerCommand) => {
    window.dispatchEvent(new Event(RANGER_NAV_PICK_EVENT))   // folds the CORE menu, if it is open
    if (!sendRangerCommand(command) && pathname !== RANGER_CHAT_PATH) router.push(RANGER_CHAT_PATH)
  }

  const inApp = onRanger && nav.openApp !== null
  const chatActive = onRanger && !inApp

  if (collapsed) return null

  return (
    <div className="flex w-full flex-col gap-6" data-stagger style={{ '--i': staggerIndex } as React.CSSProperties}>
        {/* Recent conversations: the same section header as CORE, not a row with an icon. */}
        {SHOW_RECENT && (
        <Collapsible.Root open={chatOpen} onOpenChange={setChatOpen} className="w-full">
          <Collapsible.Trigger
            suppressHydrationWarning
            className="group flex h-7 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-2xs)] px-2 pb-1 pt-2"
            onClick={(e) => {
              // From an app: back to the chat with the list open. On the chat, the header only folds.
              if (inApp || !onRanger) { e.preventDefault(); run({ cmd: 'chat' }); setChatOpen(true) }
            }}
          >
            <span className="flex flex-1 items-center gap-1.5 text-left text-[length:var(--font-size-sm)] font-medium uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">
              Recent
            </span>
            <ChevronUp size={14} className="text-[var(--color-neutral-8)] transition-transform duration-[var(--duration-slow)] ease-[var(--ease-default)] group-data-[state=closed]:rotate-180" />
          </Collapsible.Trigger>
          <Collapsible.Content suppressHydrationWarning className="nav-collapsible-content overflow-hidden pt-3">
            <SubList
              // The untitled "New conversation" isn't listed: New chat, above, covers it. `index` stays Ranger's own.
              items={nav.chats.flatMap((chat, index) => chat.untitled ? [] : [{
                key: `${index}-${chat.title}`,
                label: chat.title,
                active: chatActive && chat.live,
                dot: chat.running,
                bullet: true,
                onClick: () => run({ cmd: 'pickChat', index }),
              }])}
            />
          </Collapsible.Content>
        </Collapsible.Root>
        )}

        {/* Tasks, Artifacts and Workflows: rows with an icon, like the CORE items. They don't expand and have no page yet. */}
        <div className="w-full">
          {/* the section header: the same look as Apps/CORE, without a chevron (it doesn't fold) */}
          <div className="flex h-7 w-full items-center gap-2 px-2 pb-1 pt-2">
            <span className="flex flex-1 items-center gap-1.5 text-left text-[length:var(--font-size-sm)] font-medium uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">Ranger</span>
          </div>
          <div className="flex w-full flex-col gap-1 pt-3">
          <SubRow label="Tasks" icon={<ListChecks size={16} />} active={false} onClick={() => {}} />
          <SubRow label="Artifacts" icon={<Layers size={16} />} active={false} onClick={() => {}} />
          <SubRow label="Workflows" icon={<Workflow size={16} />} active={false} onClick={() => {}} />
          </div>
        </div>

        <Collapsible.Root open={appsOpen} onOpenChange={setAppsOpen} className="w-full">
          <Collapsible.Trigger suppressHydrationWarning className="group flex h-7 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-2xs)] px-2 pb-1 pt-2">
            <span className="flex flex-1 items-center gap-1.5 text-left text-[length:var(--font-size-sm)] font-medium uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">
              Apps
            </span>
            <ChevronUp size={14} className="text-[var(--color-neutral-8)] transition-transform duration-[var(--duration-slow)] ease-[var(--ease-default)] group-data-[state=closed]:rotate-180" />
          </Collapsible.Trigger>
          <Collapsible.Content suppressHydrationWarning className="nav-collapsible-content overflow-hidden pt-3">
            <SubRow label="All Apps" active={onRanger && nav.openApp === 'market'} onClick={() => run({ cmd: 'market' })} />
            <SubList
              items={nav.favorites.map((app) => ({
                key: app.id,
                label: app.name,
                active: onRanger && nav.openApp === app.id,
                bullet: true,
                onClick: () => run({ cmd: 'openApp', id: app.id }),
              }))}
            />
          </Collapsible.Content>
        </Collapsible.Root>
    </div>
  )
}

interface SubItem { key: string; label: string; active: boolean; dot?: boolean; bullet?: boolean; onClick: () => void }

/** A list under Chat or an Apps group: the first rows, then "More" opens the rest (it eases open) and becomes "Less". */
function SubList({ items }: { items: SubItem[] }) {
  const [expanded, setExpanded] = useState(false)
  const extra = items.slice(LIST_LIMIT)
  return (
    <div className="pb-1">
      {items.slice(0, LIST_LIMIT).map(({ key, ...item }) => <SubRow key={key} {...item} />)}
      {extra.length > 0 && (
        <>
          {/* 0fr → 1fr animates the height without measuring it; the rows fade in with it */}
          <div
            aria-hidden={!expanded}
            className="grid transition-[grid-template-rows,opacity] duration-[var(--duration-slow)] ease-[var(--ease-default)]"
            style={{ gridTemplateRows: expanded ? '1fr' : '0fr', opacity: expanded ? 1 : 0 }}
          >
            <div className="min-h-0 overflow-hidden" inert={!expanded}>
              {extra.map(({ key, ...item }) => <SubRow key={key} {...item} />)}
            </div>
          </div>
          <SubRow label={expanded ? 'Less' : 'More'} accent active={false} onClick={() => setExpanded((v) => !v)} />
        </>
      )}
    </div>
  )
}

function SubRow({ label, active, dot = false, bullet = false, strong = false, accent = false, icon, muted = false, onClick, style }: {
  label: string; active: boolean; dot?: boolean; bullet?: boolean; strong?: boolean; accent?: boolean; icon?: React.ReactNode
  muted?: boolean; onClick: () => void; style?: CSSProperties
}) {
  return (
    <Button
      variant={active ? 'soft' : 'ghost'}
      intent="neutral"
      size="sm"
      leadingIcon={dot ? <RunningDot /> : icon}
      trailingIcon={bullet ? <MoreHorizontal /> : undefined}   // the "…" shows on hover (see .ranger-row in globals.css)
      onClick={onClick}
      className="ranger-row"
      style={{
        ...SUB_ROW_STYLE,
        fontSize: 'var(--font-size-base)',
        lineHeight: 'var(--text-line-height-sm)',
        fontWeight: strong ? 'var(--font-weight-semibold)' : 'var(--font-weight-regular)',
        ...(muted && !active ? { color: 'var(--color-text-muted)' } : null),
        ...(accent && !active ? { color: 'var(--color-text-accent)' } : null),
        ...style,
      }}
    >
      {/* The bullet sits in the label, not in the button's 16px icon slot, so it only takes its own 6px. */}
      {bullet && !dot ? (
        <span className="flex min-w-0 items-center gap-2">
          <BadgeDot intent="neutral" size="sm" />
          <span className="truncate">{label}</span>
        </span>
      ) : label}
    </Button>
  )
}

/** Pulsing dot on the left while the assistant is thinking or working in this conversation. */
function RunningDot() {
  return <BadgeDot intent="base" size="md" label="Working" className="ranger-run-dot" />
}
