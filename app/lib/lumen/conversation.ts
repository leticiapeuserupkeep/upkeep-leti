'use client'

import type { WorkOrderFilter } from '@/app/lib/workOrders'
import { useSyncExternalStore } from 'react'
import { RESULTS } from '@/app/lib/lumen/results'

/**
 * The one ongoing Lumen conversation. It lives here (module scope), not in a component, so it survives every page change and
 * remount: opening Lumen from anywhere resumes the same messages and task progress; closing the drawer only hides it.
 */

export type LumenMessage =
  /** `buttons` are stronger choices than chips (the first is primary), e.g. "Looks good, create it". Both send their label. */
  | { id: number; kind: 'lumen'; text: string; chips?: string[]; buttons?: string[] }
  /** A quiet line marking what Lumen can see or did behind the scenes (like "Ran a command" in Claude): e.g. "Viewing New Work Order form". */
  | { id: number; kind: 'context'; text: string; icon: 'view' | 'leave' }
  /** Lumen working on the page, step by step (e.g. filling form fields); collapsible once finished. */
  /** A work order Lumen is drafting in the chat (no form): drawn live from the draft store (app/lib/lumen/workOrderDraft.ts). */
  | { id: number; kind: 'draft' }
  /** Work orders matching a question ("on-hold work orders"), listed inline; clicking it opens the Work Orders list with that filter. */
  | { id: number; kind: 'list'; title: string; filter: WorkOrderFilter; items: Array<{ number: string; title: string; status: string; priority: string; due?: string }> }
  | { id: number; kind: 'activity'; title: string; steps: Array<{ label: string; value: string }>; running: boolean }
  /** A purchase request Lumen is drafting in the chat: drawn live from its store (app/lib/lumen/purchaseRequest.ts). */
  | { id: number; kind: 'pr-draft' }
  /**
   * Anything Lumen hands back that has a page behind it (a quote request, an invoice check, a list…). The card is a compact summary;
   * clicking it runs `action`, which shows the same thing in depth on the right. Sections register their actions (see registerAction):
   * this is how Lumen moves the page, never on its own.
   */
  | { id: number; kind: 'link'; action: string; title: string; subtitle?: string; icon: LumenLinkIcon; tone?: 'brand' | 'warning' | 'danger'; rows?: LumenLinkRow[] }
  | { id: number; kind: 'user'; text: string }
  | { id: number; kind: 'thinking' }
  | { id: number; kind: 'done'; text: string; label: string }
  /** What Lumen made, as a compact card in the thread; clicking it opens the full thing beside the chat (like an artifact in Claude). */
  | { id: number; kind: 'card'; panel: LumenPanel }

interface LumenState {
  open: boolean
  messages: LumenMessage[]
  /** The user has opened Lumen at least once (kept across visits): the introduction and the first-time tooltip are for before that. */
  introduced: boolean
  busy: boolean
  /** What the user has typed but not sent: shared by the drawer and the full-page Chat. */
  draft: string
  /** The page the full-page Chat was opened from (null when Chat was the starting point, so there is nothing to collapse back to). */
  origin: string | null
  /** What the full-page Chat shows to the right of the conversation, if anything. */
  panel: LumenPanel | null
}

export type LumenLinkIcon = 'request' | 'quotes' | 'insights' | 'invoice' | 'list' | 'po'
/** One line of a link card: a label and a value, optionally flagged (ok = checked, warn = needs a look, danger = a problem). */
export interface LumenLinkRow { label: string; value?: string; tone?: 'ok' | 'warn' | 'danger' }

/* ── Card actions and navigation: how a clicked card shows its content on the right ── */
const actions = new Map<string, (arg: string) => void>()
let navigator: ((path: string) => void) | null = null

/** Something Lumen opens beside the conversation: a generated artifact or a small app. */
export interface LumenPanel {
  kind: 'artifact' | 'app' | 'work-order'
  title: string
  subtitle?: string
  /** How an artifact is drawn: a list of items, a bar chart (meta = value) or a few big numbers (meta = value). */
  variant?: 'list' | 'chart' | 'stats'
  items?: Array<LumenItem>
  /** What the card is about, as a signal colour (Ranger's rule: red = overdue, yellow = at risk, purple = done / live). */
  tone?: 'danger' | 'warning' | 'brand'
  /** The filter a list is already under (shown as a chip over its table), e.g. "Overdue". */
  filter?: string
  workOrder?: LumenWorkOrderData
}

/** One row of an artifact. `meta` is the one-line summary the chat card shows; the rest fill the table of a list. */
/** A work order's fields, for a work-order card made from a real form (otherwise the panel shows its placeholder work order). */
export interface LumenWorkOrderData {
  id: string; title: string; description: string; priority: string; category: string; location: string; asset: string
  assignee: string; due: string; duration: string; createdBy: string
}

export interface LumenItem { title: string; meta: string; id?: string; place?: string; due?: string; priority?: 'High' | 'Medium' | 'Low' }

const INTERACTED_KEY = 'lumen.interacted'
let state: LumenState = { open: false, messages: [], introduced: false, busy: false, draft: '', origin: null, panel: null }
let nextId = 0
let closeOnLeave = false   // set when the user closes the full-size Chat on purpose: the section it returns to then stays without the drawer

/** Where the conversation was scrolled to (null = follow the end). Not state: nothing re-renders from it. */
let scrollTop: number | null = null
const listeners = new Set<() => void>()
/** Sections Lumen already made suggestions for (module-level, so remounts and page changes don't repeat them). */
const announced = new Set<string>()
/** While set, what the user sends goes here instead of the generic simulated reply (e.g. a form Lumen is filling in). True = handled. */
let handler: ((text: string) => boolean) | null = null

type NewMessage = LumenMessage extends infer M ? (M extends LumenMessage ? Omit<M, 'id'> : never) : never
/** Only the newest options stay on offer: earlier chips and buttons that nobody picked are hidden. */
const stripOptions = (messages: LumenMessage[]) => messages.map((m) => (m.kind === 'lumen' && (m.chips || m.buttons) ? { ...m, chips: undefined, buttons: undefined } : m))

function set(patch: Partial<LumenState>) { state = { ...state, ...patch }; listeners.forEach((l) => l()) }

if (typeof window !== 'undefined') {
  try { if (window.localStorage.getItem(INTERACTED_KEY) === '1') state = { ...state, introduced: true } } catch {}
}

export function useLumenConversation(): LumenState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => state, () => state)
}

export const lumen = {
  open() {
    if (!state.introduced) { try { window.localStorage.setItem(INTERACTED_KEY, '1') } catch {} }
    set({ open: true, introduced: true })
  },
  close() { set({ open: false }) },
  /** Remember where the full-page Chat came from (null = it is the starting point: no collapse or close). */
  setOrigin(origin: string | null) { set({ origin }) },
  openPanel(panel: LumenPanel) { set({ panel }) },
  closePanel() { set({ panel: null }) },
  /** Closes the Chat on purpose: leaving it will not open the drawer. */
  closeOnLeave() { closeOnLeave = true },
  /** True once, if the user closed the Chat on purpose. */
  takeCloseOnLeave() { const v = closeOnLeave; closeOnLeave = false; return v },
  /** Seeing the full-page Chat counts as having met Lumen. */
  markIntroduced() {
    if (state.introduced) return
    try { window.localStorage.setItem(INTERACTED_KEY, '1') } catch {}
    set({ introduced: true })
  },
  toggle() { state.open ? lumen.close() : lumen.open() },
  /** Starts over (the menu's "New conversation"). */
  reset() { scrollTop = null; set({ messages: [], busy: false, draft: '', panel: null }) },
  /** TESTING ONLY (the UpKeep logo): back to the very first visit, as if Lumen had never been opened. */
  resetAll() {
    scrollTop = null
    try { window.localStorage.removeItem(INTERACTED_KEY) } catch {}
    set({ open: false, messages: [], busy: false, draft: '', origin: null, panel: null, introduced: false })
  },
  setDraft(draft: string) { set({ draft }) },
  getScroll: () => scrollTop,
  setScroll(top: number | null) { scrollTop = top },
  /** The conversation never starts empty in the drawer: it carries the earlier chat (placeholder history), once, before anything the user said. */
  seedHistory() {
    if (state.messages.some((m) => m.kind === 'user')) return
    const t = 'Brief me every morning on work orders, approvals, and meetings'
    const history: LumenMessage[] = [
      { id: ++nextId, kind: 'user', text: t },
      { id: ++nextId, kind: 'done', text: t, label: 'Done, your morning brief is set up' },
      { id: ++nextId, kind: 'card', panel: RESULTS.morningBrief },
      { id: ++nextId, kind: 'user', text: 'Track overdue inspections and draft follow-ups' },
      { id: ++nextId, kind: 'done', text: 'Track overdue inspections and draft follow-ups', label: 'Done, I found 4 overdue and drafted the follow-ups' },
      { id: ++nextId, kind: 'card', panel: RESULTS.overdueInspections },
    ]
    set({ messages: [...history, ...stripOptions(state.messages)] })
  },
  /** Lumen asks something (e.g. what to change in the app that was just opened), unless it was the last thing said. */
  ask(text: string, chips: string[] = []) {
    const last = state.messages[state.messages.length - 1]
    if (last && last.kind === 'lumen' && last.text === text) return
    // only the newest options stay on offer: earlier ones that nobody picked are hidden
    set({ messages: [...stripOptions(state.messages), { id: ++nextId, kind: 'lumen', text, chips }] })
  },
  /** Adds any message (scripted flows); returns its id. Options on earlier messages are hidden. */
  post(message: NewMessage): number {
    const id = ++nextId
    set({ messages: [...stripOptions(state.messages), { ...message, id } as LumenMessage] })
    return id
  },
  /** Changes a message in place (e.g. an activity gaining steps). */
  patch(id: number, fn: (m: LumenMessage) => LumenMessage) { set({ messages: state.messages.map((m) => (m.id === id ? fn(m) : m)) }) },
  remove(id: number) { set({ messages: state.messages.filter((m) => m.id !== id) }) },
  setBusy(busy: boolean) { set({ busy }) },
  /** A section says what its cards do when clicked: `key` is the action's prefix ("proc" handles "proc:quotes", "proc:po:108"…). */
  registerAction(key: string, fn: (arg: string) => void) { actions.set(key, fn) },
  runAction(action: string) {
    const i = action.indexOf(':')
    const key = i < 0 ? action : action.slice(0, i)
    actions.get(key)?.(i < 0 ? '' : action.slice(i + 1))
  },
  /** The drawer registers the router, so card actions can bring the user to a page. */
  setNavigator(fn: ((path: string) => void) | null) { navigator = fn },
  go(path: string) { if (typeof window !== 'undefined' && window.location.pathname !== path) navigator?.(path) },
  setHandler(fn: ((text: string) => boolean) | null) { handler = fn },
  currentHandler() { return handler },
  isBusy() { return state.busy },
  /** Offers what the user sent to the current handler; true if it took it. */
  handle(text: string) { return handler ? handler(text) : false },
  /** Lumen's per-section suggestions: true the first time for a key (then it's marked). */
  announce(key: string) { if (announced.has(key)) return false; announced.add(key); return true },
  /** Skip a section's suggestions (something more specific is already being said there). */
  markAnnounced(key: string) { announced.add(key) },
  /** The user says something (or picks an option); Lumen works on it (simulated) and reports back. `label` describes the outcome. */
  send(text: string, outcome: (text: string) => string, next: string[] = [], result?: LumenPanel) {
    const t = text.trim()
    if (!t || state.busy) return
    const thinkingId = ++nextId
    set({ busy: true, messages: [...stripOptions(state.messages), { id: ++nextId, kind: 'user', text: t }, { id: thinkingId, kind: 'thinking' }] })
    window.setTimeout(() => {
      const made: LumenMessage[] = result ? [{ id: ++nextId, kind: 'card', panel: result }] : []
      set({ busy: false, messages: [...state.messages.filter((m) => m.id !== thinkingId), { id: ++nextId, kind: 'done', text: t, label: outcome(t) }, ...made] })
      // Lumen never waits for the next prompt: it follows up with what could come next, as options to pick.
      if (next.length > 0) lumen.ask('What should I do next?', next)
    }, 1800)
  },
}
