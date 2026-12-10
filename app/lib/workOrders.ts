'use client'

import { useSyncExternalStore } from 'react'

/**
 * Work orders, shared by the Work Orders page and Lumen: the list's seed data and the ones created since (so Lumen can answer
 * questions like "show me on-hold work orders" from any page), plus the list's filter, which a Lumen card can set before it brings
 * the user to the list (the card is how Lumen moves the right-hand side; it never navigates on its own).
 */

export type WOStatus = 'Open' | 'In Progress' | 'On Hold' | 'Complete'
export type WOPriority = 'None' | 'Low' | 'Medium' | 'High'
export type WOCategory = 'Preventative' | 'Electrical' | 'Safety' | 'Upgrade' | 'Damage' | 'Inspection'

export interface WorkOrderItem {
  id: string
  woNumber: string
  title: string
  description: string
  dueDate?: string
  startDate?: string
  status: WOStatus
  priority: WOPriority
  category: WOCategory
  hasAlert?: boolean
}

/** The list opens with these (not the empty state). New work orders are numbered after them. */
export const SEED_WORK_ORDERS: WorkOrderItem[] = [
  { id: 'wo-seed-1', woNumber: '001', title: 'Replace conveyor belt #3', description: 'Belt shows wear along the left edge', dueDate: 'Dec 12, 2026', startDate: 'Dec 9, 2026', status: 'In Progress', priority: 'High', category: 'Damage', hasAlert: true },
  { id: 'wo-seed-2', woNumber: '002', title: 'Monthly lubrication – Press 4', description: 'Recurring PM, every 30 days', dueDate: 'Dec 15, 2026', startDate: 'Dec 15, 2026', status: 'Open', priority: 'Medium', category: 'Preventative' },
  { id: 'wo-seed-3', woNumber: '003', title: 'Inspect fire extinguishers – Building A', description: 'Quarterly safety walkthrough', dueDate: 'Dec 18, 2026', status: 'Open', priority: 'Medium', category: 'Safety' },
  { id: 'wo-seed-4', woNumber: '004', title: 'Fix hydraulic leak on forklift #2', description: 'Fluid pooling under the mast', dueDate: 'Dec 10, 2026', startDate: 'Dec 8, 2026', status: 'On Hold', priority: 'High', category: 'Damage' },
  { id: 'wo-seed-5', woNumber: '005', title: 'Replace HVAC filters – Unit 3', description: 'Filter change', dueDate: 'Dec 20, 2026', status: 'Open', priority: 'Low', category: 'Preventative' },
  { id: 'wo-seed-6', woNumber: '006', title: 'Check panel wiring in Line 2', description: 'Breaker tripped twice this week', dueDate: 'Dec 11, 2026', startDate: 'Dec 9, 2026', status: 'In Progress', priority: 'High', category: 'Electrical' },
  { id: 'wo-seed-7', woNumber: '007', title: 'Upgrade PLC firmware – Packaging line', description: 'Vendor patch 4.2', dueDate: 'Jan 8, 2027', status: 'Open', priority: 'Low', category: 'Upgrade' },
  { id: 'wo-seed-8', woNumber: '008', title: 'Replace forklift batteries', description: 'Battery wear is typical for fleet use', dueDate: 'Dec 5, 2026', startDate: 'Dec 2, 2026', status: 'Complete', priority: 'Medium', category: 'Preventative' },
  { id: 'wo-seed-9', woNumber: '009', title: 'Rebuild gearbox – Mixer 2', description: 'Waiting on bearing kit from vendor', dueDate: 'Dec 22, 2026', startDate: 'Dec 7, 2026', status: 'On Hold', priority: 'Medium', category: 'Damage' },
  { id: 'wo-seed-10', woNumber: '010', title: 'Replace roof drain – Warehouse East', description: 'Paused until the weather clears', dueDate: 'Jan 4, 2027', status: 'On Hold', priority: 'Low', category: 'Damage' },
]

export const STATUSES: WOStatus[] = ['Open', 'In Progress', 'On Hold', 'Complete']
export const PRIORITY_LEVELS: WOPriority[] = ['None', 'Low', 'Medium', 'High']
export const CATEGORY_LIST: WOCategory[] = ['Preventative', 'Electrical', 'Safety', 'Upgrade', 'Damage', 'Inspection']

/** "Dec 12, 2026", the list's format, from a yyyy-mm-dd date. */
export function formatDue(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** A new work order (from the form or a Lumen draft) as a row of the list. */
export function itemFromDraft(number: string, v: { title: string; description: string; priority: string; category: string; dueDate: string }): WorkOrderItem {
  return {
    id: `wo-${number}`, woNumber: number, title: v.title.trim(), description: v.description,
    dueDate: v.dueDate ? formatDue(v.dueDate) : undefined,
    status: 'Open',
    priority: (PRIORITY_LEVELS as string[]).includes(v.priority) ? (v.priority as WOPriority) : 'None',
    category: (CATEGORY_LIST as string[]).includes(v.category) ? (v.category as WOCategory) : 'Inspection',
  }
}

/* ── What has been created since the list opened (newest first) ── */

const created: WorkOrderItem[] = []
export function recordCreated(item: WorkOrderItem) { created.unshift(item) }
export function allWorkOrders() { return [...created, ...SEED_WORK_ORDERS] }

/* ── The list's filter ── */

export interface WorkOrderFilter { status?: WOStatus; priority?: WOPriority }
let filter: WorkOrderFilter = {}
const listeners = new Set<() => void>()
export function setWorkOrderFilter(next: WorkOrderFilter) { filter = next; listeners.forEach((l) => l()) }
export function useWorkOrderFilter(): WorkOrderFilter {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => filter, () => filter)
}
export function applyFilter(items: WorkOrderItem[], f: WorkOrderFilter) {
  return items.filter((wo) => (!f.status || wo.status === f.status) && (!f.priority || wo.priority === f.priority))
}

/* ── "Show me on-hold work orders": a question Lumen answers with a list ── */

export interface WorkOrderQuery { filter: WorkOrderFilter; label: string }

/** Reads a request for a list of work orders (by status and/or priority). Null when it isn't one. */
export function matchListQuery(text: string): WorkOrderQuery | null {
  const t = text.toLowerCase()
  if (!/work ?orders?|\bwos?\b/.test(t)) return null
  if (!/\b(show|list|which|what|find|see|get|pull up|give me|all|my|any)\b/.test(t)) return null
  const status: WOStatus | undefined = /on[ -]?hold|paused|blocked/.test(t) ? 'On Hold'
    : /in[ -]?progress|underway|being worked/.test(t) ? 'In Progress'
    : /\b(complete|completed|done|closed|finished)\b/.test(t) ? 'Complete'
    : /\bopen\b/.test(t) ? 'Open' : undefined
  const priority: WOPriority | undefined = /\bhigh[ -]?priority|\burgent\b/.test(t) ? 'High'
    : /\bmedium[ -]?priority/.test(t) ? 'Medium'
    : /\blow[ -]?priority/.test(t) ? 'Low' : undefined
  if (!status && !priority) return null
  const label = [priority && `${priority.toLowerCase()} priority`, status && status.toLowerCase()].filter(Boolean).join(', ')
  return { filter: { status, priority }, label }
}
