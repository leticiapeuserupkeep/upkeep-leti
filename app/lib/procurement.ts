'use client'

import { useSyncExternalStore } from 'react'
import { lumen } from '@/app/lib/lumen/conversation'

/**
 * Procurement (sample data): purchase requests and orders, the providers who quote on service work, and what the Procurement page
 * shows right now. There is no "Automate" section here: Lumen, from its drawer on any page, drafts requests, asks for quotes and checks
 * invoices, and its cards bring the user to this page with the right thing open (see app/lib/lumen/purchaseRequest.ts).
 */

export type POStatus = 'Draft' | 'Waiting approval' | 'Approved' | 'Ordered' | 'Received' | 'Invoice to check'
export const PO_STATUSES: POStatus[] = ['Draft', 'Waiting approval', 'Approved', 'Ordered', 'Received', 'Invoice to check']

export interface PORow {
  id: string
  kind: 'Request' | 'Order'
  title: string
  vendor: string
  amount: number
  status: POStatus
  site: string
  needBy?: string
  requester: string
  note?: string
}

export const SEED_ROWS: PORow[] = [
  { id: 'PO-130', kind: 'Order', title: 'Pump parts – Pump 2 rebuild', vendor: 'Grainger', amount: 5000, status: 'Approved', site: 'Main Campus', needBy: 'Dec 18', requester: 'Marcus Lee' },
  { id: 'PO-128', kind: 'Order', title: 'Chiller A condenser coil', vendor: 'Ferguson', amount: 2850, status: 'Waiting approval', site: 'Plant South', needBy: 'Dec 22', requester: 'Priya Shah', note: 'Would take Plant South over budget' },
  { id: 'PO-126', kind: 'Order', title: 'Forklift tires (4)', vendor: 'Fastenal', amount: 1240, status: 'Waiting approval', site: 'Warehouse East', needBy: 'Dec 16', requester: 'Dana Ortiz' },
  { id: 'PO-121', kind: 'Order', title: 'HVAC filters 20×25 (24)', vendor: 'Grainger', amount: 298, status: 'Ordered', site: 'Main Campus', needBy: 'Dec 14', requester: 'Marcus Lee' },
  { id: 'PO-108', kind: 'Order', title: 'Seal replacement on AC-03', vendor: 'Atlas Industrial Services', amount: 363, status: 'Invoice to check', site: 'Plant South', requester: 'You', note: 'Invoice $95 over the quote' },
  { id: 'PO-107', kind: 'Order', title: 'Seal kit SK-220', vendor: 'McMaster-Carr', amount: 184, status: 'Received', site: 'Plant South', requester: 'You' },
  { id: 'PO-096', kind: 'Order', title: 'Compressor 1 overhaul', vendor: 'Northside Compressor Co.', amount: 2400, status: 'Waiting approval', site: 'Plant South', needBy: 'Dec 20', requester: 'Priya Shah', note: 'Waiting 6 days' },
  { id: 'PO-093', kind: 'Order', title: 'Seal kit SK-220', vendor: 'McMaster-Carr', amount: 174, status: 'Received', site: 'Plant South', requester: 'Marcus Lee' },
  { id: 'PR-217', kind: 'Request', title: 'Dock door 4 springs', vendor: 'Fastenal', amount: 960, status: 'Waiting approval', site: 'Warehouse East', needBy: 'Dec 19', requester: 'Dana Ortiz' },
  { id: 'PR-215', kind: 'Request', title: 'Safety glasses (50)', vendor: 'Grainger', amount: 410, status: 'Draft', site: 'Main Campus', requester: 'Marcus Lee' },
]

export const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`

/** Providers who can quote on service work (Lumen suggests from their history with the asset and their compliance documents). */
export interface Provider { name: string; reason: string; tags: Array<{ text: string; tone: 'ok' | 'warn' | 'info' }>; suggested: boolean }
export const PROVIDERS: Provider[] = [
  { name: 'Atlas Industrial Services', reason: 'Did 3 jobs on AC-03, the latest in October', tags: [{ text: 'serves Plant South', tone: 'info' }, { text: 'Compliance documents on file', tone: 'ok' }], suggested: true },
  { name: 'Northside Compressor Co.', reason: 'Compressor specialist in your Providers list. No jobs with you yet.', tags: [{ text: 'serves Plant South', tone: 'info' }, { text: 'Compliance documents on file', tone: 'ok' }], suggested: true },
  { name: 'Bay Mechanical', reason: 'Did 1 job on Line 3 equipment', tags: [{ text: 'serves Plant South', tone: 'info' }, { text: 'A compliance document expired', tone: 'warn' }], suggested: false },
]

/** The invoice Lumen checked against its quote and work order (PO-108). */
export const INVOICE_CHECK = {
  po: 'PO-108', invoice: 'INV-2291', provider: 'Atlas Industrial Services', quote: 'Q-1188', workOrder: 'WO-4821',
  lines: [
    { line: 'Technician labor', quote: '3 h · $285.00', invoice: '4 h · $380.00', wo: '3 h 40 min logged', diff: 95 },
    { line: 'Call-out fee', quote: '$60.00', invoice: '$60.00', wo: '–', diff: 0 },
    { line: 'Consumables', quote: '$18.00', invoice: '$18.00', wo: '–', diff: 0 },
  ],
  quoteTotal: 363, invoiceTotal: 458,
}

/* ── What the Procurement page shows (Lumen's cards set it, then bring the user here) ── */

export type ProcView =
  | { kind: 'list'; status?: POStatus; highlight?: string }
  | { kind: 'request' }
  | { kind: 'po'; id: string }

interface ProcState { view: ProcView; quotesOpen: boolean; rows: PORow[] }
let state: ProcState = { view: { kind: 'list' }, quotesOpen: false, rows: SEED_ROWS }
const listeners = new Set<() => void>()
function set(patch: Partial<ProcState>) { state = { ...state, ...patch }; listeners.forEach((l) => l()) }
export function useProcurement(): ProcState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => state, () => state)
}

export const procurement = {
  /** Shows a view on the Procurement page, going there if the user is elsewhere. */
  open(view: ProcView, quotesOpen = false) {
    lumen.closePanel()
    lumen.markAnnounced('/procurement')   // a card brought them: that card is the context, not the page's opening summary
    set({ view, quotesOpen })
    lumen.go('/procurement')
  },
  show(view: ProcView) { set({ view, quotesOpen: false }) },
  setQuotesOpen(quotesOpen: boolean) { set({ quotesOpen }) },
  add(row: PORow) { set({ rows: [row, ...state.rows.filter((r) => r.id !== row.id)] }) },
  update(id: string, patch: Partial<PORow>) { set({ rows: state.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) }) },
  rows() { return state.rows },
  view() { return state.view },
}
