'use client'

import { useSyncExternalStore } from 'react'
import { lumen, type LumenLinkRow } from '@/app/lib/lumen/conversation'
import { INVOICE_CHECK, PROVIDERS, money, procurement, type POStatus } from '@/app/lib/procurement'

/**
 * Lumen and procurement (simulated). The same pattern as work orders, with no "Automate" section of its own:
 *   - From any page, "We need 2 seal kits for the Line 3 compressor by Friday" → Lumen drafts a purchase request in a live card in
 *     the chat. Every value it fills carries where it came from, and anything it guessed is flagged for a check.
 *   - Clicking the card opens the request on the Procurement page (the full form). The card and the form are the same draft.
 *   - Service work needs quotes: Lumen suggests providers in a card; clicking it opens the quote request on the right.
 *   - On Procurement, Lumen opens with what needs attention (this month's numbers, an invoice that doesn't match its quote) as cards.
 */

/* ── Catalog (sample) ── */

interface Part { match: RegExp; name: string; short: string; vendor: string; price: number; note: string; alt?: { vendor: string; price: number } }
const PARTS: Part[] = [
  { match: /seal ?kits?/i, name: 'Seal kit SK-220', short: 'Seal kit', vendor: 'McMaster-Carr', price: 184, note: 'last paid on PO #93 · cheaper of 2 vendors', alt: { vendor: 'Grainger', price: 203 } },
  { match: /filters?/i, name: 'HVAC filter 20×25', short: 'Filters', vendor: 'Grainger', price: 12.4, note: 'last paid on PO #121', alt: { vendor: 'Fastenal', price: 13.1 } },
  { match: /belts?/i, name: 'Conveyor belt 12 in', short: 'Belt', vendor: 'Fastenal', price: 640, note: 'last paid on PO #88', alt: { vendor: 'Grainger', price: 702 } },
  { match: /bearings?/i, name: 'Bearing 6205-2RS', short: 'Bearings', vendor: 'Grainger', price: 18.5, note: 'last paid on PO #101', alt: { vendor: 'McMaster-Carr', price: 21 } },
  { match: /hoses?/i, name: 'Hydraulic hose kit', short: 'Hose kit', vendor: 'Fastenal', price: 96, note: 'last paid on PO #99' },
]

interface Asset { match: RegExp; name: string; short: string; site: string; parent: string; workOrder: string; matchedOn: string }
const ASSETS: Asset[] = [
  { match: /compressor|ac-?03|line ?3/i, name: 'Air Compressor AC-03', short: 'AC-03', site: 'Plant South', parent: 'Line 3', workOrder: 'WO-4821 · Oil leak, AC-03', matchedOn: 'compressor on Line 3' },
  { match: /pump/i, name: 'Pump 2', short: 'Pump 2', site: 'Main Campus', parent: 'Building B', workOrder: 'WO-004 · Hydraulic leak, Pump 2', matchedOn: 'pump' },
  { match: /conveyor/i, name: 'Conveyor #3', short: 'Conveyor #3', site: 'Plant North', parent: 'Packaging line', workOrder: 'WO-001 · Replace conveyor belt #3', matchedOn: 'conveyor' },
  { match: /hvac|air ?con/i, name: 'HVAC Unit 3', short: 'HVAC Unit 3', site: 'Main Campus', parent: 'Building A', workOrder: 'WO-005 · Replace HVAC filters', matchedOn: 'HVAC' },
]

/* ── The draft ── */

export interface PRLine { item: string; type: 'Part' | 'Service' | 'Other cost'; qty: number | null; vendor: string; unit: number | null; note?: string; quote?: 'needed' | 'requested'; updated?: boolean }
export interface PRValues { title: string; location: string; asset: string; workOrder: string; needBy: string; glCode: string; budget: string; lines: PRLine[] }
export type PRField = Exclude<keyof PRValues, 'lines'> | 'lines'

/** Where a value came from ("from asset AC-03"): shown under each field; `check` marks one Lumen guessed and wants confirmed. */
export interface Source { text: string; check?: boolean }

interface PRState {
  values: PRValues
  sources: Partial<Record<PRField, Source>>
  active: PRField | null
  working: boolean
  attached: boolean
  cardId: number | null
  quoteScope: string
  quoteTo: string[]
  submitted: string | null
}

const EMPTY: PRValues = { title: '', location: '', asset: '', workOrder: '', needBy: '', glCode: '', budget: '', lines: [] }
let state: PRState = { values: EMPTY, sources: {}, active: null, working: false, attached: false, cardId: null, quoteScope: '', quoteTo: [], submitted: null }
const listeners = new Set<() => void>()
function set(patch: Partial<PRState>) { state = { ...state, ...patch }; listeners.forEach((l) => l()) }
export function usePRDraft(): PRState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => state, () => state)
}

/** What Lumen checked before submitting ("Before you submit"): ok, or something for the user to look at. */
export function prChecks(s: PRState = state): LumenLinkRow[] {
  const v = s.values
  if (!v.title) return []
  const rows: LumenLinkRow[] = []
  if (v.glCode) rows.push({ label: `GL code found on the parent asset and active in your GL list`, tone: 'ok' })
  if (v.budget) rows.push({ label: `Within the ${v.budget} budget`, tone: 'ok' })
  if (s.sources.needBy?.check) rows.push({ label: 'Confirm the need-by date', tone: 'warn' })
  if (!v.needBy) rows.push({ label: 'Add a need-by date', tone: 'warn' })
  const service = v.lines.find((l) => l.type === 'Service')
  if (service?.quote === 'needed') rows.push({ label: 'The service line needs a provider quote. You can submit the parts now and add the service when a quote is accepted.', tone: 'warn' })
  if (service?.quote === 'requested') rows.push({ label: `Quote requested from ${s.quoteTo.length} providers`, tone: 'ok' })
  return rows
}

export function prTotal(v: PRValues = state.values) {
  return v.lines.reduce((sum, l) => sum + (l.qty && l.unit ? l.qty * l.unit : 0), 0)
}

const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms))
let run = 0
let nextPR = 219

/* ── Dates ── */

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function formatNeedBy(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y) return ''
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
function dateFrom(text: string): { date: string; said: string; check: boolean } | null {
  const t = text.toLowerCase()
  const today = new Date()
  const plus = (n: number) => { const d = new Date(today); d.setDate(d.getDate() + n); return d }
  if (/\btomorrow\b/.test(t)) return { date: iso(plus(1)), said: 'tomorrow', check: false }
  if (/\bnext week\b/.test(t)) return { date: iso(plus(7)), said: 'next week', check: true }
  const m = t.match(/\b(next )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/)
  if (m) {
    let add = (DAYS.indexOf(m[2]) - today.getDay() + 7) % 7 || 7
    if (m[1]) add += add < 7 ? 7 : 0
    // "by Friday" could be this Friday or next: Lumen picks the nearest and asks
    return { date: iso(plus(add)), said: `${m[1] ? 'next ' : ''}${m[2][0].toUpperCase()}${m[2].slice(1)}`, check: !m[1] }
  }
  return null
}

const NUMBERS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, ten: 10, twelve: 12, dozen: 12 }
function qtyFrom(text: string, part: Part): number | null {
  const m = text.match(new RegExp(`\\b(\\d+|a|an|one|two|three|four|five|six|ten|twelve|dozen)\\s+(?:new\\s+|more\\s+)?${part.match.source}`, 'i'))
  if (!m) return null
  return /^\d+$/.test(m[1]) ? Number(m[1]) : NUMBERS[m[1].toLowerCase()] ?? null
}

/* ── Recognising what the user asks for ── */

/** "We need 2 seal kits for the Line 3 compressor by Friday": something to buy. (Work orders and questions are handled elsewhere.) */
export function isPurchaseIntent(text: string) {
  if (/work ?order/i.test(text) || /^\s*(show|list|which|what|how many|find)\b/i.test(text)) return false
  return /\b(need|order|buy|purchase|get|reorder|requisition)\b/i.test(text) && (PARTS.some((p) => p.match.test(text)) || /purchase request|\bPR\b/i.test(text))
}

/** "Which POs are waiting for my approval?": a list question (answered with a list card). */
export function matchProcQuery(text: string): { status: POStatus; label: string } | null {
  if (!/\b(po|pos|purchase (orders?|requests?)|approvals?)\b/i.test(text)) return null
  if (/waiting|approv|pending/i.test(text)) return { status: 'Waiting approval', label: 'waiting for your approval' }
  if (/invoice/i.test(text)) return { status: 'Invoice to check', label: 'with an invoice to check' }
  if (/\b(ordered|on order|open)\b/i.test(text)) return { status: 'Ordered', label: 'on order' }
  return null
}

/* ── Lumen working ── */

function think(ms = 900) {
  lumen.setBusy(true)
  const id = lumen.post({ kind: 'thinking' })
  return sleep(ms).then(() => { lumen.remove(id); lumen.setBusy(false) })
}

export const prDraft = {
  /** From the chat (any page): the user asked to buy something. */
  start(text: string) {
    run += 1
    lumen.post({ kind: 'user', text })
    lumen.setHandler(handleMessage)
    set({ values: EMPTY, sources: {}, active: null, working: false, attached: true, cardId: null, quoteScope: '', quoteTo: [], submitted: null })
    void draft(text)
  },
  /** "New Purchase Request" on Procurement: an empty form (the manual way), with a way in to Lumen. */
  newBlank() {
    run += 1
    if (state.cardId !== null) lumen.remove(state.cardId)
    set({ values: EMPTY, sources: {}, active: null, working: false, attached: false, cardId: null, quoteScope: '', quoteTo: [], submitted: null })
    procurement.show({ kind: 'request' })
  },
  /** "Describe it to Lumen" on the empty form. */
  attach() {
    lumen.markAnnounced('/procurement')
    lumen.setHandler(handleMessage)
    set({ attached: true })
    lumen.seedHistory()
    lumen.post({ kind: 'lumen', text: 'I can see the new purchase request. Tell me what you need, for which asset and by when, and I’ll fill it in with the right vendor, budget and GL code.' })
    lumen.open()
  },
  /** The draft card was clicked: the request opens on Procurement. */
  openForm() { if (state.attached || state.submitted) procurement.open({ kind: 'request' }) },
  setField(field: Exclude<PRField, 'lines'>, value: string) {
    const sources = { ...state.sources }
    delete sources[field]   // edited by the user: it's theirs now
    set({ values: { ...state.values, [field]: value }, sources })
  },
  setQty(i: number, qty: number) {
    const lines = state.values.lines.map((l, j) => (j === i ? { ...l, qty, updated: false } : l))
    set({ values: { ...state.values, lines } })
  },
  toggleProvider(name: string) {
    set({ quoteTo: state.quoteTo.includes(name) ? state.quoteTo.filter((n) => n !== name) : [...state.quoteTo, name] })
  },
  setScope(quoteScope: string) { set({ quoteScope }) },
  /** From the quote request panel or the chat. */
  sendQuotes() { void sendQuotes(false) },
  submit() { void submit(false) },
  discard() {
    run += 1
    if (state.cardId !== null) lumen.remove(state.cardId)
    lumen.setHandler(null)
    set({ values: EMPTY, sources: {}, attached: false, cardId: null })
    procurement.show({ kind: 'list' })
  },
}

async function draft(text: string) {
  const me = run
  const part = PARTS.find((p) => p.match.test(text))
  const asset = ASSETS.find((a) => a.match.test(text))
  await think(1000)
  if (me !== run) return
  if (!part) {
    lumen.post({ kind: 'lumen', text: 'Sure. What do you need to order, and for which asset?' })
    return
  }
  if (!asset) {
    lumen.post({ kind: 'lumen', text: `Which asset are the ${part.short.toLowerCase()}s for? That tells me the site, the budget and the GL code.`, chips: ASSETS.slice(0, 3).map((a) => a.name) })
    pendingPartText = text
    return
  }
  await fill(text, part, asset)
}
let pendingPartText = ''

async function fill(text: string, part: Part, asset: Asset) {
  const me = run
  const qty = qtyFrom(text, part) ?? 1
  const service = /replace|install|fit|swap|someone|technician|labou?r|fix it/i.test(text)
  const when = dateFrom(text)
  set({ working: true, cardId: lumen.post({ kind: 'pr-draft' }) })
  const steps: Array<[PRField, Partial<PRValues>, Source]> = [
    ['title', { title: `${part.short}${service ? ' and replacement' : ''} for ${asset.short}` }, { text: 'from your description' }],
    ['location', { location: asset.site }, { text: `from asset ${asset.short}` }],
    ['asset', { asset: asset.name }, { text: `matched “${asset.matchedOn}”` }],
    ['workOrder', { workOrder: asset.workOrder }, { text: 'open work order on this asset' }],
    ...(when ? [['needBy', { needBy: when.date }, { text: `From “by ${when.said}”.${when.check ? ' Is this the right one?' : ''}`, check: when.check }] as [PRField, Partial<PRValues>, Source]] : []),
    ['glCode', { glCode: '6120 · Equipment repairs' }, { text: `from parent asset ${asset.parent}` }],
    ['budget', { budget: `${asset.site} Maintenance` }, { text: 'location budget · within limit after this request' }],
  ]
  for (const [field, patch, source] of steps) {
    if (me !== run) return
    set({ active: field, values: { ...state.values, ...patch }, sources: { ...state.sources, [field]: source } })
    await sleep(260)
  }
  const lines: PRLine[] = [
    { item: part.name, type: 'Part', qty, vendor: part.vendor, unit: part.price, note: part.note },
    ...(service ? [{ item: `${part.short.replace(/ ?kits?$|s$/i, '')} replacement`, type: 'Service', qty: 1, vendor: '', unit: null, note: `Technician to replace the ${part.short.toLowerCase()} on ${asset.short}`, quote: 'needed' } as PRLine] : []),
    { item: 'Shipping', type: 'Other cost', qty: null, vendor: part.vendor, unit: null, note: 'Added at order' },
  ]
  set({ active: 'lines', values: { ...state.values, lines }, sources: { ...state.sources, lines: { text: part.note } } })
  await sleep(400)
  if (me !== run) return
  set({
    active: null, working: false,
    quoteTo: PROVIDERS.filter((p) => p.suggested).map((p) => p.name),
    quoteScope: `Replace the ${part.short.toLowerCase()} on ${asset.name} (${asset.parent}, ${asset.site}). ${asset.workOrder.split(' · ')[1]} reported again, 2 work orders in the last 90 days. We supply the part (${part.name.split(' ').pop()}).${when ? ` Work must be done before ${formatNeedBy(when.date)}.` : ''}`,
  })
  await think(500)
  if (me !== run) return
  const checks: string[] = []
  if (when?.check) checks.push(`is ${formatNeedBy(when.date)} the right ${when.said}?`)
  if (!when) checks.push('when do you need it by?')
  lumen.post({
    kind: 'lumen',
    text: `Here’s the purchase request: ${qty} × ${part.name} from ${part.vendor} (${money(qty * part.price)}, the cheaper of 2 vendors)${service ? ', plus the replacement, which needs a provider quote' : ''}. Open the card to see where each value came from.${checks.length ? ` One thing to check: ${checks.join(' ')}` : ''}`,
  })
  if (service) {
    lumen.post({
      kind: 'link', action: 'proc:quotes', icon: 'quotes', tone: 'brand',
      title: `Request quotes: ${lines[1].item}`, subtitle: 'Providers I’d ask · open to review the scope',
      rows: PROVIDERS.map((p) => ({ label: p.name, value: p.suggested ? p.reason.split('.')[0] : 'A compliance document expired', tone: p.suggested ? 'ok' : 'warn' })),
    })
  }
  offerNext()
}

/** What the user can do next, depending on what's left. */
function offerNext() {
  const service = state.values.lines.find((l) => l.type === 'Service')
  const chips: string[] = []
  if (state.sources.needBy?.check) chips.push(`Yes, ${formatNeedBy(state.values.needBy)}`, 'No, next Friday')
  if (service?.quote === 'needed') chips.push('Send the quote requests')
  const part = state.values.lines.find((l) => l.type === 'Part')
  if (part?.qty) chips.push(`Make it ${part.qty + 1} so we keep a spare`)
  lumen.post({ kind: 'lumen', text: 'Anything to change, or shall I submit it for approval?', buttons: ['Submit for approval'], chips })
}

const CONFIRM_DATE = /^(yes|yep|correct|that'?s right|right)\b/i
const SUBMIT = /^(submit|send (it )?for approval|looks good|go ahead|do it|lgtm)/i

function handleMessage(text: string): boolean {
  if (!state.attached) return false
  if (state.working || lumen.isBusy()) return true
  lumen.post({ kind: 'user', text })
  void respond(text)
  return true
}

async function respond(text: string) {
  const me = run
  // still waiting for the asset ("which asset are they for?")
  if (!state.values.title && pendingPartText) {
    const asset = ASSETS.find((a) => a.match.test(text) || a.name === text)
    const part = PARTS.find((p) => p.match.test(pendingPartText))
    if (asset && part) { await think(600); if (me === run) await fill(`${pendingPartText} ${text}`, part, asset); return }
  }
  if (!state.values.title) { await draft(text); return }
  if (/discard|cancel|never ?mind/i.test(text)) { prDraft.discard(); lumen.post({ kind: 'lumen', text: 'OK, I’ve discarded that request.' }); return }
  if (SUBMIT.test(text)) { await submit(true); return }
  if (/quote/i.test(text) && /send|request|ask/i.test(text)) { await sendQuotes(true); return }

  await think(700)
  if (me !== run) return
  const changes: string[] = []
  const part = state.values.lines.findIndex((l) => l.type === 'Part')
  const partLine = state.values.lines[part]
  const catalog = PARTS.find((p) => p.name === partLine?.item)

  const when = dateFrom(text)
  if (when && !(CONFIRM_DATE.test(text) && !/next/i.test(text))) {
    set({ active: 'needBy', values: { ...state.values, needBy: when.date }, sources: { ...state.sources, needBy: { text: `changed in the chat (“${when.said}”)` } } })
    changes.push(`Need by is now ${formatNeedBy(when.date)}.`)
  } else if (CONFIRM_DATE.test(text) && state.sources.needBy?.check) {
    set({ active: 'needBy', sources: { ...state.sources, needBy: { text: 'confirmed by you' } } })
    changes.push(`Got it, ${formatNeedBy(state.values.needBy)} it is.`)
  }
  const n = text.match(/\b(\d+|two|three|four|five|six)\b/i)
  if (catalog && n && (catalog.match.test(text) || /make it|spare|more/i.test(text))) {
    const qty = /^\d+$/.test(n[1]) ? Number(n[1]) : NUMBERS[n[1].toLowerCase()]
    const lines = state.values.lines.map((l, i) => (i === part ? { ...l, qty, updated: true } : l))
    set({ active: 'lines', values: { ...state.values, lines } })
    changes.push(`Line 1 is now ${qty} × ${catalog.name} (${money(qty * catalog.price)})${/spare/i.test(text) ? '. That also brings stock back to its minimum of 2' : ''}.`)
  }
  if (catalog?.alt && new RegExp(catalog.alt.vendor, 'i').test(text)) {
    const lines = state.values.lines.map((l, i) => (i === part ? { ...l, vendor: catalog.alt!.vendor, unit: catalog.alt!.price, note: `switched in the chat · ${money(catalog.alt!.price - catalog.price)} more per unit`, updated: true } : l))
    set({ active: 'lines', values: { ...state.values, lines } })
    changes.push(`Switched to ${catalog.alt.vendor} at ${money(catalog.alt.price)} each.`)
  }
  await sleep(500)
  set({ active: null })
  if (changes.length === 0) {
    lumen.post({ kind: 'lumen', text: 'I can change quantities, the vendor or the need-by date, send the quote requests, or submit it for approval.' })
    offerNext()
    return
  }
  lumen.post({ kind: 'lumen', text: `Done. ${changes.join(' ')}` })
  offerNext()
}

async function sendQuotes(fromChat: boolean) {
  const me = run
  if (!fromChat) lumen.post({ kind: 'user', text: 'Send the quote requests' })
  await think(800)
  if (me !== run) return
  const lines = state.values.lines.map((l) => (l.type === 'Service' ? { ...l, quote: 'requested' as const } : l))
  set({ values: { ...state.values, lines } })
  procurement.setQuotesOpen(false)
  lumen.post({ kind: 'done', label: 'Sent quote requests', text: state.quoteTo.join(' and ') })
  lumen.post({ kind: 'lumen', text: 'Their quotes come back to this request, and I’ll tell you when they do. You can submit the parts now and add the service when you accept a quote.' })
  offerNext()
}

async function submit(fromChat: boolean) {
  const me = run
  if (!fromChat) lumen.post({ kind: 'user', text: 'Submit for approval' })
  await think(800)
  if (me !== run) return
  const id = `PR-${nextPR++}`
  const v = state.values
  procurement.add({ id, kind: 'Request', title: v.title, vendor: v.lines.find((l) => l.type === 'Part')?.vendor ?? '', amount: prTotal(v), status: 'Waiting approval', site: v.location, needBy: v.needBy ? formatNeedBy(v.needBy).replace(/^\w+, /, '') : undefined, requester: 'You', note: v.lines.some((l) => l.quote) ? 'Service line waiting on quotes' : undefined })
  if (state.cardId !== null) lumen.remove(state.cardId)
  lumen.setHandler(null)
  set({ attached: false, cardId: null, submitted: id })
  procurement.show({ kind: 'list', highlight: id })
  lumen.post({ kind: 'done', label: 'Submitted for approval', text: `${id} · ${v.title}` })
  lumen.post({
    kind: 'link', action: `proc:list::${id}`, icon: 'request', tone: 'brand', title: `${id} · ${v.title}`, subtitle: 'Purchase request · waiting for approval',
    rows: [
      ...v.lines.filter((l) => l.qty && l.unit).map((l) => ({ label: `${l.qty} × ${l.item}`, value: money((l.qty ?? 0) * (l.unit ?? 0)) })),
      ...v.lines.filter((l) => l.quote).map((l) => ({ label: l.item, value: l.quote === 'requested' ? 'Quotes requested' : 'Quote needed', tone: 'warn' as const })),
      { label: 'Approver', value: 'Dana Ortiz (Plant South budget owner)' },
    ],
  })
  lumen.post({ kind: 'lumen', text: `Dana Ortiz approves ${v.location} purchases, so it’s with her now. Anything else?`, chips: ['Show POs waiting for my approval'] })
}

/* ── Arriving on Procurement: what needs attention, as cards ── */

export function procurementArrival() {
  lumen.post({
    kind: 'link', action: 'proc:list:Waiting approval', icon: 'insights', tone: 'brand', title: 'Procurement this month', subtitle: 'Written today at 7:00 AM from data you can see',
    rows: [
      { label: '$38,450 committed across 24 POs', value: 'largest PO-130, $5,000' },
      { label: '4 POs wait for your approval ($7,450)', value: 'oldest PO-096, 6 days', tone: 'warn' },
      { label: 'PO-128 would take Plant South over budget', value: '$2,200 left', tone: 'warn' },
      { label: 'McMaster-Carr raised SK-220 by 6%', value: 'still $19 under Grainger' },
    ],
  })
  lumen.post({
    kind: 'link', action: 'proc:po:PO-108', icon: 'invoice', tone: 'warning', title: `${INVOICE_CHECK.invoice} from Atlas is ${money(INVOICE_CHECK.invoiceTotal - INVOICE_CHECK.quoteTotal)} over its quote`,
    subtitle: `${INVOICE_CHECK.po} · Seal replacement on AC-03`,
    rows: INVOICE_CHECK.lines.map((l) => ({ label: l.line, value: l.diff ? `${l.invoice} billed vs ${l.quote} quoted` : 'Matches', tone: l.diff ? 'warn' : 'ok' })),
  })
  lumen.post({ kind: 'lumen', text: 'Two things need you here: 4 approvals, and an invoice that doesn’t match its quote (the work order logged 3 h 40 min, Atlas billed 4 h).', chips: ['Show POs waiting for my approval', 'We need 2 seal kits for the Line 3 compressor by Friday'] })
}

/** A list question, answered with a list card (from any page). */
export async function answerProcQuery(text: string, q: { status: POStatus; label: string }) {
  lumen.post({ kind: 'user', text })
  await think(900)
  const rows = procurement.rows().filter((r) => r.status === q.status)
  if (rows.length === 0) { lumen.post({ kind: 'lumen', text: `Nothing ${q.label} right now.` }); return }
  const total = rows.reduce((s, r) => s + r.amount, 0)
  lumen.post({ kind: 'lumen', text: `${rows.length} purchase order${rows.length === 1 ? '' : 's'} ${q.label}, ${money(total)} in all.` })
  lumen.post({
    kind: 'link', action: `proc:list:${q.status}`, icon: 'list', tone: q.status === 'Waiting approval' ? 'warning' : 'brand',
    title: `${q.label[0].toUpperCase()}${q.label.slice(1)}`, subtitle: `${rows.length} · open in Procurement`,
    rows: rows.map((r) => ({ label: `${r.id} · ${r.title}`, value: money(r.amount), tone: r.note ? 'warn' : undefined })),
  })
}

/* ── The invoice check: approving the quoted amount and asking about the difference ── */

export async function approveQuotedAmount() {
  lumen.open()
  lumen.post({ kind: 'user', text: `Approve ${money(INVOICE_CHECK.quoteTotal)} and ask about labor` })
  await think(900)
  procurement.update('PO-108', { status: 'Approved', note: `Approved ${money(INVOICE_CHECK.quoteTotal)} · asked about labor` })
  lumen.post({ kind: 'done', label: 'Approved', text: `${money(INVOICE_CHECK.quoteTotal)} of ${INVOICE_CHECK.invoice}` })
  lumen.post({
    kind: 'lumen',
    text: 'Here’s the note to Atlas: “Hi, we approved $363.00 of INV-2291, the amount on quote Q-1188. The invoice bills 4 h of labor, but the quote was 3 h and work order WO-4821 logs 3 h 40 min. Could you send a corrected invoice, or tell us what the extra time covered?” Send it?',
    buttons: ['Send to Atlas'], chips: ['Mention the 3 h 40 min we’d accept'],
  })
  const prev = lumen.currentHandler()
  lumen.setHandler((t) => {
    if (!/send to atlas|send it|mention/i.test(t)) return prev ? prev(t) : false
    lumen.post({ kind: 'user', text: t })
    lumen.setHandler(prev)
    void think(600).then(() => {
      lumen.post({ kind: 'done', label: 'Sent to Atlas Industrial Services', text: 'in their Provider Portal, on PO-108' })
      lumen.post({ kind: 'lumen', text: 'I’ll let you know when they reply. A corrected invoice will be checked the same way.' })
    })
    return true
  })
}

/* ── What the cards do ── */

lumen.registerAction('proc', (arg) => {
  if (arg === 'request') { procurement.open({ kind: 'request' }); return }
  if (arg === 'quotes') { procurement.open({ kind: 'request' }, true); return }
  if (arg.startsWith('po:')) { procurement.open({ kind: 'po', id: arg.slice(3) }); return }
  if (arg.startsWith('list')) {
    const [, status, highlight] = arg.split(':')
    procurement.open({ kind: 'list', status: (status || undefined) as POStatus | undefined, highlight: highlight || undefined })
  }
})
