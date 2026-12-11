'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ArrowUp, Maximize2, Mic, Minimize2, MoreHorizontal, PanelLeft, Plus, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { lumen, useLumenConversation } from '@/app/lib/lumen/conversation'
import { Tooltip, TooltipProvider } from '@/app/components/ui'

const LUMEN_SRC = '/ultranova/lumen.html'

export const LUMEN_DRAWER_W = 400

/** The drawer's header asks the app layout to fold or unfold the sidebar with this window event. */
export const TOGGLE_SIDEBAR_EVENT = 'app:toggle-sidebar'

/** Ranger's page background (Figma "Main Content"): white with two soft blurred glows, a yellow-green one top right and a blue one bottom left.
 *  The full-size Chat and Ranger sit on it, and the Lumen drawer itself is plain white. */
export const RANGER_BACKDROP = [
  'radial-gradient(ellipse 58% 62% at 94% 22%, rgba(189, 202, 87, 0.17) 0%, rgba(189, 202, 87, 0.08) 45%, transparent 100%)',
  'radial-gradient(ellipse 56% 48% at 18% 86%, rgba(59, 0, 222, 0.09) 0%, rgba(59, 0, 222, 0.04) 45%, transparent 100%)',
  '#ffffff',
].join(', ')

let openDrawers = 0

// The drawer's width: 400 by default, dragged between MIN and MAX from its right edge, and remembered for the session.
const MIN_DRAWER_W = 320
const MAX_DRAWER_W = 720
let drawerW = LUMEN_DRAWER_W
const widthListeners = new Set<() => void>()
function setDrawerWidth(w: number) {
  drawerW = Math.min(MAX_DRAWER_W, Math.max(MIN_DRAWER_W, Math.round(w)))
  if (openDrawers > 0) document.documentElement.style.setProperty('--lumen-drawer-w', `${drawerW}px`)
  widthListeners.forEach((l) => l())
}
function useDrawerWidth() {
  return useSyncExternalStore((l) => { widthListeners.add(l); return () => { widthListeners.delete(l) } }, () => drawerW, () => LUMEN_DRAWER_W)
}

/** The scrollbar shows only while the list is actively scrolling (see .lumen-scroll in globals.css): flag it, and clear the flag shortly after the last scroll event. */
const scrollTimers = new WeakMap<HTMLElement, number>()
function revealScrollbar(el: HTMLElement) {
  el.dataset.scrolling = ''
  window.clearTimeout(scrollTimers.get(el))
  scrollTimers.set(el, window.setTimeout(() => { delete el.dataset.scrolling }, 700))
}

/** Tells the layout how much room the open drawer takes (the page's left margin). Counted, so several mounted drawers can't clobber each other. */
export function useLumenDrawerSpace(open: boolean) {
  // (a layout effect, so the page already has its margin on the frame it appears, with no jump)
  useLayoutEffect(() => {
    if (!open) return
    const root = document.documentElement
    openDrawers += 1
    root.style.setProperty('--lumen-drawer-w', `${drawerW}px`)
    root.dataset.lumenDrawer = 'open'
    return () => {
      openDrawers -= 1
      if (openDrawers <= 0) { openDrawers = 0; root.style.removeProperty('--lumen-drawer-w'); delete root.dataset.lumenDrawer }
    }
  }, [open])
}

/** A Lumen mascot (the 3D assistant on a transparent page). `wave` bumps to make it wave. */
/** A full-page takeover (create forms, record views) covers the app nav; while one is open the Lumen drawer sits at the left edge. */
let takeovers = 0
export function useFullPageTakeover(active: boolean) {
  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    takeovers++
    root.style.setProperty('--lumen-drawer-left', '0px')
    return () => { if (--takeovers <= 0) { takeovers = 0; root.style.removeProperty('--lumen-drawer-left') } }
  }, [active])
}

export function LumenBot({ size, still = false, wave = 0, noShadow = false }: { size: number; still?: boolean; wave?: number; noShadow?: boolean }) {
  const ref = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    if (wave > 0) ref.current?.contentWindow?.postMessage({ type: 'lumen:wave' }, window.location.origin)
  }, [wave])
  return (
    <iframe
      ref={ref}
      src={`${LUMEN_SRC}?${[still && 'still=1', noShadow && 'noshadow=1'].filter(Boolean).join('&')}`}
      title="Lumen"
      tabIndex={-1}
      aria-hidden
      style={{ width: size, height: size, border: 0, background: 'transparent', pointerEvents: 'none' }}
    />
  )
}

interface LumenDrawerProps {
  /** Shown (true) or shut (false). The drawer is revealed from its left edge, so it grows out of the sidebar. */
  open: boolean
  onClose: () => void
  /** "Expand chat": switches to the full-page Chat. Omit it where there is no full-page view. */
  onExpand?: () => void
  /** For the scrolling body: lets the conversation remember and restore where it was scrolled to. */
  scrollRef?: Ref<HTMLDivElement>
  onScroll?: () => void
  /** Buttons left of the close button (e.g. a menu). */
  headerActions?: ReactNode
  /** The scrolling body. */
  children: ReactNode
  /** The one-line composer at the bottom. */
  footer: ReactNode
  /** Pinned over the header / content boundary, half on each (only in the drawer, not the full-size Chat). */
  mascot?: ReactNode
  /** Marks the page as already showing an AI box, so the dock/rail steps aside while this is open. */
  coversDock?: boolean
  /** The full-size Chat: the same surface widened to fill the content area under the top bar (the page makes no room for it). */
  expanded?: boolean
}

/**
 * The one Lumen drawer, used everywhere (the dock on every page, Nova's panel on Work Orders / Assets / …): same header,
 * same white surface, same entrance, full height over the top bar.
 * It opens on the LEFT, right after the sidebar (--sidebar-w, set by the app layout). While it is open the page makes room
 * for it through --lumen-drawer-w, which every user of this component sets via useLumenDrawerSpace().
 */
export function LumenDrawer({ open, onClose, onExpand, scrollRef, onScroll, headerActions, children, footer, mascot, coversDock = false, expanded = false }: LumenDrawerProps) {
  // Whether the conversation overflows the drawer (then the mascot is pinned at the top instead of centered in the free room).
  const width = useDrawerWidth()
  const startResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const startX = e.clientX
    const startW = drawerW
    const root = document.documentElement
    root.dataset.lumenResizing = ''
    const move = (ev: PointerEvent) => setDrawerWidth(startW + ev.clientX - startX)
    const up = () => {
      delete root.dataset.lumenResizing
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  const [pinned, setPinned] = useState(false)
  const listRef = useRef<HTMLDivElement | null>(null)
  const setList = useCallback((el: HTMLDivElement | null) => {
    listRef.current = el
    if (typeof scrollRef === 'function') scrollRef(el)
    else if (scrollRef) (scrollRef as { current: HTMLDivElement | null }).current = el
  }, [scrollRef])
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const measure = () => setPinned(el.scrollHeight > el.clientHeight + 1)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const mo = new MutationObserver(measure)
    mo.observe(el, { childList: true, subtree: true })
    return () => { ro.disconnect(); mo.disconnect() }
  }, [open, expanded])
  useLumenDrawerSpace(open && !expanded)
  const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)'
  return (
    <aside
      aria-label="Lumen"
      aria-hidden={!open}
      inert={!open}
      data-ai-composer={coversDock && open ? '' : undefined}
      className="fixed z-50 flex flex-col border-r border-solid"
      // Revealed from the left edge. The same element grows from the drawer to the full-size Chat and back, so collapsing is one motion.
      style={{
        left: 'var(--lumen-drawer-left, var(--sidebar-w, 344px))',
        top: expanded ? 60 : 0,
        height: expanded ? 'calc(100% - 60px)' : '100%',
        width: expanded ? 'calc(100vw - var(--lumen-drawer-left, var(--sidebar-w, 344px)))' : width,
        maxWidth: expanded ? 'none' : '92vw',
        borderRightColor: expanded ? 'transparent' : 'var(--color-border-neutral-rest)',
        clipPath: open ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
        opacity: open ? 1 : 0,
        transition: `left 320ms ${EASE}, top 420ms ${EASE}, height 420ms ${EASE}, width 420ms ${EASE}, background-color 420ms ${EASE}, border-color 420ms ${EASE}, clip-path 420ms ${EASE}, opacity 420ms ${EASE}`,
      }}
    >
      {!expanded && <div role="separator" aria-orientation="vertical" aria-label="Resize chat" onPointerDown={startResize} onDoubleClick={() => setDrawerWidth(LUMEN_DRAWER_W)} className="lumen-resize absolute right-0 top-0 z-20 h-full w-2 cursor-col-resize" />}
      {/* the backdrop fades in as the full-size Chat (which sits on the page's own) shrinks into the drawer */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: '#fff', opacity: expanded ? 0 : 1, transition: `opacity 420ms ${EASE}` }} />
      {!expanded && mascot && pinned && <div className="pointer-events-none absolute left-1/2 top-[24px] z-10 -translate-x-1/2">{mascot}</div>}
      {!expanded && (
        <div className="flex items-center justify-between px-[var(--space-lg)] py-[var(--space-md)]">
          <div className="flex items-center gap-[var(--space-sm)]">
            {/* the sidebar toggle, which the section's top bar gives up while this drawer is open */}
            <button type="button" aria-label="Toggle sidebar" onClick={() => window.dispatchEvent(new Event(TOGGLE_SIDEBAR_EVENT))} className="-ml-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border-0 bg-transparent hover:bg-[var(--color-neutral-3)]"><PanelLeft size={20} className="text-[color:var(--color-neutral-7)]" aria-hidden /></button>
            <h2 className="m-0 text-[length:var(--font-size-md)] font-semibold text-[var(--color-text-default)]">Ask Lumen</h2>
          </div>
          <div className="flex items-center gap-1">
            {headerActions}
            <LumenHeaderButtons onExpand={onExpand} onClose={onClose} />
          </div>
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        <div className={`flex min-h-0 flex-col min-w-0 flex-1`}>
          <div ref={setList} onScroll={(e) => { revealScrollbar(e.currentTarget); onScroll?.() }} className="lumen-scroll flex min-h-0 flex-1 flex-col overflow-y-auto">
            {!expanded && mascot && (
              // the free room above the messages: Lumen sits centered in it, and is pinned at the top (above) once the conversation scrolls
              <div className="relative min-h-[48px] flex-1">{!pinned && <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">{mascot}</div>}</div>
            )}
            {/* always the same wrapper (it only stops constraining the width in the drawer), so the conversation is never remounted when the Chat shrinks to make room for an artifact */}
            <div className={expanded ? 'mx-auto flex w-full flex-1 flex-col pb-[var(--space-lg)] max-w-[720px]' : 'contents'}>{children}</div>
          </div>
          <div className={expanded ? `mx-auto w-full max-w-[720px] px-[var(--space-md)] pb-10 pt-[var(--space-md)]` : 'p-[var(--space-md)]'}>{footer}</div>
        </div>
      </div>
    </aside>
  )
}

/** Lumen at the top of the drawer, with a greeting. */
export function LumenGreeting({ title, subtitle, wave }: { title?: string; subtitle?: string; wave?: number }) {
  return (
    <div className="flex flex-col items-center px-[var(--space-lg)] pt-[var(--space-md)]">
      <LumenBot size={104} wave={wave} />
      {title && <p className="m-0 text-[length:var(--font-size-lg)] font-semibold text-[var(--color-text-default)]">{title}</p>}
      {subtitle && <p className="m-0 pb-[var(--space-md)] text-[length:var(--font-size-base)] text-[var(--color-text-muted)]">{subtitle}</p>}
    </div>
  )
}

/** A suggestion the user can click. */
export function LumenChip({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-[var(--radius-xs)] border border-[var(--color-border-neutral-hover)] bg-transparent p-3 text-left text-[length:calc(var(--font-size-sm)+1px)] font-medium text-[var(--color-text-default)] transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-surface-neutral-soft-rest)]"
    >
      {children}
    </button>
  )
}

/**
 * The composer. In the drawer it is one compact line (Enter sends). On the full-page Chat (`large`) it is the big message box: a tall
 * multi-line field (Shift+Enter for a new line) with attach, voice and send underneath, focused as the page opens.
 */
export function LumenComposer({ value, onChange, onSubmit, placeholder, disabled = false, inputRef, large = false }: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  placeholder: string
  disabled?: boolean
  inputRef?: Ref<HTMLInputElement>
  large?: boolean
}) {
  if (large) {
    return (
      <div className="lumen-chatbar flex flex-col gap-[var(--space-sm)] rounded-[var(--radius-md)] p-[var(--space-md)]">
        <label className="sr-only" htmlFor="lumen-chat-input">{placeholder}</label>
        <textarea
          id="lumen-chat-input"
          autoFocus
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSubmit() } }}
          placeholder={placeholder}
          className="min-h-[72px] w-full resize-none bg-transparent px-1 text-[length:var(--font-size-md)] leading-6 text-[var(--color-neutral-12)] placeholder:text-[var(--color-neutral-8)] outline-none"
        />
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Add attachment" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-solid border-[var(--color-border-neutral-hover)] bg-transparent text-[var(--color-icon-muted)] hover:bg-[var(--color-surface-neutral-soft-rest)]"><Plus size={16} aria-hidden /></button>
          <div className="flex items-center gap-[var(--space-xs)]">
            <button type="button" aria-label="Voice input" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[var(--color-icon-muted)] hover:bg-[var(--color-surface-neutral-soft-rest)]"><Mic size={16} aria-hidden /></button>
            <button
              type="button"
              aria-label="Send"
              onClick={onSubmit}
              disabled={!value.trim() || disabled}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-0 bg-[var(--color-accent-9)] text-white transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-accent-10)] disabled:bg-[var(--color-neutral-3)] disabled:text-[var(--color-neutral-7)] cursor-pointer disabled:cursor-default"
            >
              <ArrowUp size={15} strokeWidth={2.25} />
            </button>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="ai-focus-box flex items-center gap-2 rounded-[var(--radius-sm)] p-2">
      <label className="sr-only" htmlFor="lumen-drawer-input">{placeholder}</label>
      <input
        id="lumen-drawer-input"
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit() } }}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent px-1 text-[length:var(--font-size-base)] text-[var(--color-neutral-12)] placeholder:text-[var(--color-neutral-8)] outline-none"
      />
      <button
        type="button"
        aria-label="Send"
        onClick={onSubmit}
        disabled={!value.trim() || disabled}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-0 bg-[var(--color-accent-9)] text-white transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-accent-10)] disabled:bg-[var(--color-neutral-3)] disabled:text-[var(--color-neutral-7)] cursor-pointer disabled:cursor-default"
      >
        <ArrowUp size={15} strokeWidth={2.25} />
      </button>
    </div>
  )
}

const HEADER_BUTTON = 'flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border-0 bg-transparent text-[var(--color-icon-muted)] hover:bg-[var(--color-surface-neutral-soft-rest)]'

/** The 3-dots menu in the Lumen header (drawer and full page alike). */
export function LumenHeaderMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" aria-label="Lumen menu" className={HEADER_BUTTON}>
          <MoreHorizontal size={16} aria-hidden />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content side="bottom" align="end" sideOffset={6} className="z-[60] min-w-[190px] rounded-[var(--radius-xs)] border border-[var(--color-border-neutral-hover)] bg-[var(--color-surface-panel)] p-1">
          <DropdownMenu.Item
            onSelect={() => lumen.reset()}
            className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-2xs)] px-2 py-1.5 text-[length:var(--font-size-base)] text-[var(--color-text-default)] outline-none data-[highlighted]:bg-[var(--color-surface-neutral-soft-rest)]"
          >
            New conversation
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/**
 * The size and close buttons of the Lumen header. In the drawer the size button expands to the full page; on the full page
 * (`expanded`) the same slot shrinks back to the drawer.
 */
export function LumenHeaderButtons({ onExpand, onClose, expanded = false }: { onExpand?: () => void; onClose: () => void; expanded?: boolean }) {
  const SizeIcon = expanded ? Minimize2 : Maximize2
  const sizeLabel = expanded ? 'Collapse chat' : 'Expand chat'
  return (
    <TooltipProvider delayDuration={300}>
      {onExpand && (
        <Tooltip content={sizeLabel} side="bottom">
          <button type="button" aria-label={sizeLabel} onClick={onExpand} className={HEADER_BUTTON}><SizeIcon size={16} aria-hidden /></button>
        </Tooltip>
      )}
      <Tooltip content={expanded ? 'Close chat' : 'Hide chat'} side="bottom">
        <button type="button" aria-label={expanded ? 'Close chat' : 'Hide chat'} onClick={onClose} className={HEADER_BUTTON}><X size={16} aria-hidden /></button>
      </Tooltip>
    </TooltipProvider>
  )
}

/**
 * The controls of the full-page Chat, shown in the top bar. The menu is always there; "Collapse chat" and "Close chat" only exist when
 * the Chat was reached from another page (it was collapsed to the drawer and expanded again): as the starting point there is
 * nothing to go back to. Collapse returns to that page with the drawer open; Close returns there with Lumen hidden.
 */
export function LumenChatHeaderActions() {
  const router = useRouter()
  const { origin } = useLumenConversation()
  const leave = (openDrawer: boolean) => { if (!origin) return; if (!openDrawer) lumen.closeOnLeave(); router.push(origin) }
  return (
    <div className="flex items-center gap-1">
      <LumenHeaderMenu />
      {origin && <LumenHeaderButtons expanded onExpand={() => leave(true)} onClose={() => leave(false)} />}
    </div>
  )
}

/**
 * What Lumen can see, as one quiet line right above the composer (where the eye already is, unlike the header): the page beside the
 * drawer, kept current as the user moves; while Lumen is working on that page it says so and its dot pulses.
 */
export function LumenStatusLine({ viewing, working }: { viewing: string | null; working?: string | null }) {
  if (!viewing && !working) return null
  return (
    <p aria-live="polite" className="m-0 mb-[var(--space-xs)] flex items-center gap-1.5 px-1 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${working ? 'lumen-dot-pulse' : ''}`} style={{ background: '#710bff' }} aria-hidden />
      {/* keyed, so each change of page or activity fades in */}
      <span key={working ?? viewing ?? ''} className="lumen-fade-in truncate">
        {working ?? <>Looking at <span className="font-medium text-[var(--color-text-default)]">{viewing}</span></>}
      </span>
    </p>
  )
}
