'use client'

import { useSyncExternalStore } from 'react'

/**
 * Bridge between UpKeep's sidebar and Ranger's chat (/public/ultranova/home.html, shown in an iframe at /ranger/chat).
 * Ranger posts what its own (hidden) sidebar lists — `ranger:state` — and UpKeep's sidebar posts back what the user
 * picked — `ranger:cmd`. The last state is cached so the sidebar can list chats and apps before Ranger is open.
 */

export interface RangerChat { title: string; live: boolean; untitled: boolean; running: boolean }
export interface RangerApp { id: string; name: string }
export interface RangerTask { id: string; title: string }
export interface RangerNavState {
  chats: RangerChat[]
  favorites: RangerApp[]
  recent: RangerApp[]
  /** Tasks created in the chat. Empty until the assistant creates one. */
  tasks: RangerTask[]
  /** The app open in Ranger ('market' = the Apps catalog), or null in the chat. */
  openApp: string | null
  /** The assistant is working on the conversation in progress. */
  running: boolean
}

export type RangerCommand =
  | { cmd: 'chat' }
  | { cmd: 'newChat' }
  | { cmd: 'pickChat'; index: number }
  | { cmd: 'openApp'; id: string }
  | { cmd: 'market' }
  | { cmd: 'tasks' }
  | { cmd: 'ask'; text: string }

export const RANGER_CHAT_PATH = '/ranger/chat'
const STORAGE_KEY = 'ranger.nav.v1'

/** Ranger's demo data (same as home.html's defaults), until Ranger has been opened once. */
const DEFAULT_STATE: RangerNavState = {
  chats: [
    { title: 'New conversation', live: true, untitled: true, running: false },
    ...['Overdue work orders this week', 'Why Conveyor #3 keeps stopping', 'PM schedule for Line 2', 'Parts below minimum', 'Safety walkthrough results', 'Technician workload by site']
      .map((title) => ({ title, live: false, untitled: false, running: false })),
  ],
  favorites: [{ id: 'backlog', name: 'Backlog Health' }, { id: 'downtime', name: 'Downtime Log' }],
  recent: [
    { id: 'pdf', name: 'PDF Export Studio' }, { id: 'pmbuilder', name: 'PM Test Builder' }, { id: 'pm', name: 'PM Compliance' },
    { id: 'parts', name: 'Parts Reorder Board' }, { id: 'safety', name: 'Safety Walkthrough' },
  ],
  tasks: [],
  openApp: null,
  running: false,
}

let state: RangerNavState = DEFAULT_STATE
let frame: MessageEventSource | null = null
let pending: RangerCommand | null = null
const listeners = new Set<() => void>()

function emit() { listeners.forEach((l) => l()) }

function post(command: RangerCommand) {
  ;(frame as Window).postMessage({ type: 'ranger:cmd', ...command }, window.location.origin)
}

if (typeof window !== 'undefined') {
  try {
    const cached = window.localStorage.getItem(STORAGE_KEY)
    if (cached) state = { ...DEFAULT_STATE, ...JSON.parse(cached) }
  } catch {}
  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin || !e.data || typeof e.data.type !== 'string') return
    if (e.data.type === 'ranger:ready') {
      frame = e.source
      if (pending) { post(pending); pending = null }
    } else if (e.data.type === 'ranger:state' && e.source === frame) {
      const { chats, favorites, recent, tasks, openApp, running } = e.data as RangerNavState
      state = {
        chats: (chats ?? []).map((chat) => ({ ...chat, running: !!chat.running })),
        favorites, recent, tasks: tasks ?? [], openApp, running,
      }
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {}
      emit()
    }
  })
}

/** Called by the Ranger frame once its page has loaded. The page's own `ranger:ready` can arrive before this module is listening
 * (the frame is server-rendered), and then the sidebar rows would silently do nothing until something else woke them. */
export function connectRangerFrame(win: MessageEventSource) {
  frame = win
  if (pending) { post(pending); pending = null }
  emit()
}

/** Called by the Ranger frame when it goes away, so commands wait for the next one. */
export function disconnectRangerFrame() {
  frame = null
  emit()
}

/** Whether Ranger's chat is on screen and listening. */
export function isRangerConnected() { return frame !== null }

/**
 * Sends a command to Ranger's chat. When it isn't open, it is kept and sent once Ranger is ready;
 * the caller then navigates to RANGER_CHAT_PATH (returns false).
 */
export function sendRangerCommand(command: RangerCommand): boolean {
  if (frame) { post(command); return true }
  pending = command
  return false
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useRangerNav() {
  const nav = useSyncExternalStore(subscribe, () => state, () => DEFAULT_STATE)
  const connected = useSyncExternalStore(subscribe, () => frame !== null, () => false)
  return { ...nav, connected }
}

/** Fired when a row in the sidebar's Ranger section is picked; the CORE legacy menu listens and folds itself. */
export const RANGER_NAV_PICK_EVENT = 'ranger:nav-pick'
