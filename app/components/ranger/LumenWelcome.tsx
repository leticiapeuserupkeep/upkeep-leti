'use client'

import { ArrowUpRight, BellRing, ClipboardList, Eye, LayoutGrid, Search, type LucideIcon } from 'lucide-react'
import { LumenBot } from '@/app/components/ranger/LumenDrawer'

/** Lumen's starters on the welcome page, the same five as Ranger's. */
const STARTERS: Array<{ icon: LucideIcon; text: string }> = [
  { icon: ClipboardList, text: 'Brief me every morning on work orders, approvals, and meetings' },
  { icon: Search, text: 'Watch for equipment failures and prepare the next steps' },
  { icon: BellRing, text: 'Alert me when parts delays put planned work at risk' },
  { icon: Eye, text: 'Track overdue inspections and draft follow-ups' },
  { icon: LayoutGrid, text: 'Show me all cards' },
]

/**
 * The welcome page of the full-page Chat, before the user has said anything: Lumen, a gradient "Hi Leti", and the starters as
 * large rows, one under the other. Picking one starts the conversation.
 */
export function LumenWelcome({ wave, onPick }: { wave?: number; onPick: (text: string) => void }) {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-1 flex-col items-center px-[var(--space-lg)]">
      {/* Lumen and the greeting are centered in the free space; the starters sit at the bottom, close to the message box. */}
      <div className="flex w-full flex-1 flex-col items-center justify-center gap-[var(--space-lg)]">
      <LumenBot size={120} wave={wave} />
      <div className="flex flex-col items-center gap-[var(--space-xs)] text-center">
        <h1
          className="m-0 text-[32px] font-light leading-[38px]"
          style={{ backgroundImage: 'linear-gradient(90deg, #0021dc 42.7%, #8d0bff 97.9%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}
        >
          Hi Leti, I’m Lumen
        </h1>
        <p className="m-0 text-[length:var(--font-size-lg)] text-[var(--color-text-muted)]">Here to help you get things done, even when you’re away.</p>
      </div>
      </div>
      <ul className="m-0 flex w-full list-none flex-col gap-[var(--space-sm)] p-0">
        {STARTERS.map(({ icon: Icon, text }) => (
          <li key={text}>
            <button
              type="button"
              onClick={() => onPick(text)}
              className="lumen-starter nova-enter flex w-full cursor-pointer items-center gap-[var(--space-md)] rounded-[var(--radius-sm)] p-[var(--space-sm)] pr-[var(--space-md)] text-left"
            >
              <span className="lumen-starter__icon flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-[color-mix(in_srgb,var(--color-surface-neutral-soft-rest)_55%,#fff)] text-[var(--color-text-default)] transition-colors duration-[var(--duration-fast)]"><Icon size={18} aria-hidden /></span>
              <span className="min-w-0 flex-1 text-[length:var(--font-size-md)] text-[var(--color-text-default)]">{text}</span>
              <ArrowUpRight size={16} aria-hidden className="shrink-0 text-[var(--color-icon-muted)]" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
