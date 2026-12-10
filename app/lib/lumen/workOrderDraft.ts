'use client'

import { useSyncExternalStore } from 'react'
import { lumen, type LumenWorkOrderData } from '@/app/lib/lumen/conversation'
import { formatDue, itemFromDraft, recordCreated, type WorkOrderItem } from '@/app/lib/workOrders'

export { formatDue }

/**
 * The New Work Order form, and Lumen filling it in (simulated). The form lives in module scope like the Lumen conversation, so the
 * page's form and the drawer's chat both read and write the same draft: whatever Lumen sets shows up in the form as it works, and
 * whatever the user types in the form is what Lumen sees.
 *
 * The flow: the form offers "Create with Lumen" → Lumen opens, says it can see the form → the user describes the job → Lumen fills
 * the fields one by one (an activity in the chat, a glow on each field) → asks for whatever is still missing → offers to create it.
 * The user can submit from either side at any point.
 */

export const PRIORITIES = ['None', 'Low', 'Medium', 'High'] as const
export const CATEGORIES = ['Damage', 'Electrical', 'Inspection', 'Preventative', 'Safety', 'Upgrade'] as const
export const LOCATIONS = ['Main Campus · Building A', 'Main Campus · Building B', 'Plant North', 'Plant South', 'Warehouse East'] as const
export const ASSIGNEES = ['Marcus Lee', 'Priya Shah', 'Dana Ortiz', 'Mechanical team', 'Electrical team', 'Unassigned'] as const
export const DURATIONS = ['30 min', '1 h', '2 h', '4 h', '8 h'] as const
export const ASSETS: Array<{ name: string; location: string; match: RegExp }> = [
  { name: 'Pump 2', location: 'Main Campus · Building B', match: /\bpump\b/i },
  { name: 'Conveyor #3', location: 'Plant North', match: /conveyor/i },
  { name: 'Chiller A', location: 'Main Campus · Building A', match: /chiller/i },
  { name: 'Forklift #2', location: 'Warehouse East', match: /forklift/i },
  { name: 'Compressor 1', location: 'Plant South', match: /compressor/i },
  { name: 'Dock Door 4', location: 'Warehouse East', match: /\bdock\b|\bdoor\b/i },
  { name: 'Boiler 1', location: 'Plant North', match: /boiler/i },
  { name: 'HVAC Unit 3', location: 'Main Campus · Building A', match: /hvac|air ?con|\bac\b/i },
]

export interface WODraft {
  title: string
  description: string
  priority: string
  category: string
  location: string
  asset: string
  assignee: string
  /** yyyy-mm-dd (a date input's value) */
  dueDate: string
  duration: string
}
export type WOField = keyof WODraft

export const FIELD_LABELS: Record<WOField, string> = {
  title: 'Title', description: 'Description', priority: 'Priority', category: 'Category', location: 'Location',
  asset: 'Asset', assignee: 'Assigned to', dueDate: 'Due date', duration: 'Estimated duration',
}
/** The order Lumen fills things in (top of the form to the bottom). */
const FILL_ORDER: WOField[] = ['title', 'description', 'priority', 'category', 'location', 'asset', 'assignee', 'dueDate', 'duration']

const EMPTY: WODraft = { title: '', description: '', priority: '', category: '', location: '', asset: '', assignee: '', dueDate: '', duration: '' }

type Stage = 'describe' | 'details' | 'review'
/** Where the draft lives: the New Work Order form on the page, or a draft card in the chat (no form at all). */
export type DraftMode = 'form' | 'chat'

interface DraftState {
  /** The form is on screen (form mode only). */
  open: boolean
  mode: DraftMode
  values: WODraft
  /** Fields Lumen set (and the user hasn't changed since): marked in the form. */
  byLumen: WOField[]
  /** The field Lumen is writing right now (it glows). */
  active: WOField | null
  /** Lumen is helping with this draft (it takes what the user sends). */
  attached: boolean
  working: boolean
  stage: Stage
  /** The chat's draft card (chat mode), so it can be taken out once the work order is created or moved to the form. */
  cardId: number | null
}

let state: DraftState = { open: false, mode: 'form', values: EMPTY, byLumen: [], active: null, attached: false, working: false, stage: 'describe', cardId: null }
const listeners = new Set<() => void>()
function set(patch: Partial<DraftState>) { state = { ...state, ...patch }; listeners.forEach((l) => l()) }

export function useWODraft(): DraftState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => state, () => state)
}

/** Each run of Lumen's work gets a number; closing the form bumps it, so a run that is mid-way stops touching the draft. */
let run = 0
const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

/**
 * Work orders are numbered after the 10 the list opens with. The Work Orders page registers how a created work order joins its list;
 * created while that page isn't mounted (from the chat on another page), they wait here and the page takes them when it mounts.
 */
export interface CreatedWorkOrder { number: string; values: WODraft; item: WorkOrderItem }
let nextNumber = 11
let onCreate: ((wo: CreatedWorkOrder) => void) | null = null
const pending: CreatedWorkOrder[] = []
/** How the chat moves to another page (the drawer registers the router), e.g. to open a chat draft in the form. */
let navigate: ((path: string) => void) | null = null

/** Words that describe a problem (as opposed to only asking for a work order). */
const PROBLEM = /leak|nois|grind|squeal|squeak|rattl|knock|vibrat|overheat|too hot|broke|won[’']?t|not working|stopped|\bdown\b|fail|trip|crack|replace|inspect|slipping|stuck|jam|smell|smoke|spark|fault|clog|worn|wear|damag|repair|fix/i

/** "Create a new work order for the conveyor belt" → "conveyor belt": what's left once the ask itself is taken out. */
function stripIntent(text: string) {
  return text
    .replace(/^\s*(hey|hi|ok|okay)?[,\s]*(lumen)?[,\s]*/i, '')
    .replace(/^(please\s+)?((i|we)\s+)?((need|want|would like|have)\s+)?(to\s+)?((create|make|log|file|raise|submit|start|add|draft|put in|open)\s+)?(me\s+)?((a|an)\s+)?(new\s+)?work[ -]?order\s*/i, '')
    .replace(/^[,:;–—-]+\s*/, '')
    .replace(/^(for|on|about|because|since)\s+/i, '')
    .replace(/^(the|a|an|our)\s+/i, '')
    .trim()
}

/** "I need to create a work order…" and the like: the chat-first way in. */
const INTENT = /\b(create|new|make|log|file|raise|submit|start|add|need|want|draft|put in)\b[^.?!]*\bwork[ -]?order\b/i
/** …but not questions about existing ones ("show me my open work orders"). */
const NOT_INTENT = /\b(show|list|which|how many|find|search|overdue|my|open work orders|all)\b/i

export const woDraft = {
  /** The Work Orders page registers while mounted. When it really goes away (not React's dev-mode remount), its form closes. */
  registerCreate(fn: ((wo: CreatedWorkOrder) => void) | null) {
    onCreate = fn
    if (fn) pending.splice(0).forEach(fn)
    else window.setTimeout(() => { if (!onCreate) woDraft.closeForm() }, 0)
  },
  registerNavigate(fn: ((path: string) => void) | null) { navigate = fn },
  openForm(values: WODraft = EMPTY, byLumen: WOField[] = []) {
    lumen.closePanel()   // a work order open beside the chat would cover the form
    set({ open: true, mode: 'form', values, byLumen, active: null, attached: false, working: false, stage: 'describe', cardId: null })
  },
  /** Cancel / close. If Lumen was helping, it stops routing messages to the form (the status line shows the page it's back on). */
  closeForm() {
    if (state.mode !== 'form') return
    if (state.cardId !== null) { set({ open: false, mode: 'chat' }); return }   // from a chat draft: back to the card, still live
    run += 1
    if (state.attached) {
      lumen.setHandler(null)
      lumen.setBusy(false)
    }
    set({ open: false, attached: false, working: false, active: null })
  },
  /** The user edits a field in the form: it is theirs now (no Lumen mark). */
  setField(field: WOField, value: string) {
    set({ values: { ...state.values, [field]: value }, byLumen: state.byLumen.filter((f) => f !== field) })
  },
  /** "Create with Lumen" on the form: opens the drawer, Lumen reaches out, and takes over what the user sends. */
  attachLumen() {
    if (state.attached) { lumen.open(); return }
    lumen.markAnnounced('/work-orders')   // no generic "here's what I'd improve" on top of this
    lumen.setHandler(handleMessage)
    lumen.seedHistory()   // before posting: seeding on open would otherwise clear the options offered below
    const filled = FILL_ORDER.filter((f) => state.values[f])
    lumen.post({
      kind: 'lumen',
      text: filled.length > 0
        ? `I can see the work order you’ve started${state.values.title ? ` (“${state.values.title}”)` : ''}. Tell me what’s going on and I’ll fill in the rest of the form as we go.`
        : 'I can see you’re creating a work order. Describe the problem in your own words (what’s wrong, where, how urgent) and I’ll fill in the form as we go.',
    })
    set({ attached: true, stage: filled.includes('title') ? 'details' : 'describe' })
    lumen.open()
  },
  /** Does this chat message ask for a new work order? (Not while the form is taking messages.) */
  isCreateIntent(text: string) { return !state.attached && INTENT.test(text) && !NOT_INTENT.test(text) },
  /** The chat-first way: the user asked Lumen for a work order. No form; Lumen drafts it in a card in the chat. */
  startInChat(text: string) {
    run += 1
    lumen.setHandler(handleMessage)
    set({ open: false, mode: 'chat', values: EMPTY, byLumen: [], active: null, attached: true, working: false, stage: 'describe', cardId: null })
    lumen.post({ kind: 'user', text })
    // The ask itself ("create a work order for…") isn't the problem: Lumen drafts from what's left. With no problem described yet it
    // asks for one (naming the asset if the user did, which it keeps).
    const body = stripIntent(text)
    const asset = ASSETS.find((a) => a.match.test(body))
    if (!PROBLEM.test(body)) {
      if (asset) set({ values: { ...state.values, asset: asset.name, location: asset.location } })
      void ask(asset
        ? `Sure. What’s wrong with ${asset.name}?`
        : 'Sure. What’s the problem? Tell me what’s wrong, where, and how urgent it is, and I’ll draft it for you.')
      return
    }
    void work(body)
  },
  /** The draft card was clicked: the right-hand side shows it in depth, as the New Work Order form on Work Orders, with the same values.
   *  The card stays in the chat and keeps updating as Lumen works; Lumen keeps taking messages. Nothing moves unless the user clicks. */
  openDraft() {
    if (state.cardId === null) return
    lumen.closePanel()
    lumen.markAnnounced('/work-orders')   // arriving there, no generic suggestions on top of this
    set({ open: true, mode: 'form' })
    navigate?.('/work-orders')
  },
  /** Drops the chat draft. */
  discard() {
    if (state.cardId === null || !state.attached) return
    run += 1
    if (state.cardId !== null) lumen.remove(state.cardId)
    lumen.setHandler(null)
    lumen.setBusy(false)
    set({ open: false, attached: false, working: false, active: null, cardId: null })
    lumen.post({ kind: 'lumen', text: 'OK, I’ve discarded that draft.' })
  },
  /** Creates the work order (from the form's button or from the chat). It joins the list, the form closes, the chat reports it. */
  submit() {
    if (!state.values.title.trim()) return
    const values = state.values
    const number = String(nextNumber++).padStart(3, '0')
    const item = itemFromDraft(number, values)
    recordCreated(item)   // so Lumen's list answers include it
    const created = { number, values, item }
    if (onCreate) onCreate(created); else pending.push(created)
    const { attached: wasAttached, mode, cardId } = state
    run += 1
    if (cardId !== null) lumen.remove(cardId)   // the draft card gives way to the created work order's card
    set({ open: false, attached: false, working: false, active: null, cardId: null })
    if (!wasAttached) return
    lumen.setHandler(null)
    lumen.setBusy(false)
    lumen.post({ kind: 'done', label: 'Created', text: `WO #${number} · ${values.title}` })
    lumen.post({
      kind: 'card',
      panel: {
        kind: 'work-order', tone: 'brand', title: `WO #${number} · ${values.title}`,
        subtitle: `Work order · ${values.asset || values.location || 'No asset'}`,
        workOrder: toCardData(number, values),
      },
    })
    lumen.ask('It’s in your work order list. Anything else?', ['Create another work order', 'Show me my open work orders'])
    // "Create another" starts over the same way (the form again, or another chat draft); anything else is ordinary chat again.
    lumen.setHandler((t) => {
      lumen.setHandler(null)
      if (!/^create another/i.test(t)) return false
      if (mode === 'chat') { woDraft.startInChat(t); return true }
      lumen.post({ kind: 'user', text: t })
      woDraft.openForm()
      woDraft.attachLumen()
      return true
    })
  },
}

function toCardData(number: string, v: WODraft): LumenWorkOrderData {
  return {
    id: `WO-${number}`, title: v.title, description: v.description, priority: v.priority || 'None', category: v.category,
    location: v.location, asset: v.asset, assignee: v.assignee || 'Unassigned', due: v.dueDate ? formatDue(v.dueDate) : '',
    duration: v.duration, createdBy: 'Lumen',
  }
}

/* ── Lumen's side (simulated) ── */

const CONFIRM = /^(looks good|yes|yep|yeah|create|submit|go ahead|file it|ship it|do it|lgtm|perfect|great|sounds good)/i

function handleMessage(text: string): boolean {
  if (!state.attached || (state.mode === 'form' && !state.open)) return false
  if (state.working) return true
  if (state.cardId !== null && /^(discard|cancel|never ?mind|forget it)/i.test(text)) { lumen.post({ kind: 'user', text }); woDraft.discard(); return true }
  lumen.post({ kind: 'user', text })
  if (CONFIRM.test(text) && state.values.title) {
    void confirmAndSubmit()
    return true
  }
  void work(text)
  return true
}

async function confirmAndSubmit() {
  const me = run
  lumen.setBusy(true)
  const thinking = lumen.post({ kind: 'thinking' })
  await sleep(700)
  lumen.remove(thinking)
  if (me !== run) return
  woDraft.submit()
}

/** Lumen says something after a beat (thinking first). */
async function ask(text: string) {
  const me = run
  lumen.setBusy(true)
  const thinking = lumen.post({ kind: 'thinking' })
  await sleep(700)
  lumen.remove(thinking)
  lumen.setBusy(false)
  if (me !== run) return
  lumen.post({ kind: 'lumen', text })
}

async function work(text: string) {
  const me = ++run
  const alive = () => me === run && state.attached && (state.mode === 'chat' || state.open)
  lumen.setBusy(true)
  set({ working: true })
  const thinking = lumen.post({ kind: 'thinking' })
  await sleep(900)
  lumen.remove(thinking)
  if (!alive()) return

  const patch = extract(text, state.values, state.stage === 'describe' && !state.values.title)
  const fields = FILL_ORDER.filter((f) => patch[f] !== undefined && patch[f] !== state.values[f])

  if (fields.length === 0) {
    lumen.post({ kind: 'lumen', text: `I didn’t catch anything to change there. You can tell me things like “make it high priority”, “assign it to Priya” or “due Friday”${state.mode === 'form' ? ', or edit the form directly' : ''}.` })
    finish()
    return
  }

  const first = state.stage === 'describe' && !state.values.title
  // In the form, a step-by-step log in the chat says what changed on the page. In the chat, the draft card itself fills in (one card,
  // kept as the newest thing in the conversation so it's always where the eye is).
  let activity: number | null = null
  if (state.mode === 'form') activity = lumen.post({ kind: 'activity', title: first ? 'Filling in the form' : 'Updating the form', steps: [], running: true })
  else {
    if (state.cardId !== null) lumen.remove(state.cardId)
    set({ cardId: lumen.post({ kind: 'draft' }) })
  }
  for (const field of fields) {
    if (!alive()) return
    const value = patch[field] as string
    set({ active: field })
    if (field === 'title' || field === 'description') {
      // typed in, so it reads as Lumen writing it
      for (let i = 1; i <= value.length; i += 3) {
        if (!alive()) return
        set({ values: { ...state.values, [field]: value.slice(0, i) } })
        await sleep(14)
      }
    }
    set({ values: { ...state.values, [field]: value }, byLumen: state.byLumen.includes(field) ? state.byLumen : [...state.byLumen, field] })
    if (activity !== null) lumen.patch(activity, (m) => (m.kind === 'activity' ? { ...m, steps: [...m.steps, { label: FIELD_LABELS[field], value: field === 'dueDate' ? formatDue(value) : field === 'description' ? 'Written from your message' : value }] } : m))
    await sleep(field === 'title' || field === 'description' ? 220 : 380)
  }
  if (!alive()) return
  set({ active: null })
  const n = fields.length
  if (activity !== null) lumen.patch(activity, (m) => (m.kind === 'activity' ? { ...m, running: false, title: `${first ? 'Filled in' : 'Updated'} ${n} field${n === 1 ? '' : 's'}` } : m))
  await sleep(250)
  if (!alive()) return
  nextQuestion()
  finish()
}

function finish() {
  lumen.setBusy(false)
  set({ working: false, active: null })
}

/** After each change Lumen asks for the most important thing still missing, or, once nothing is, offers to create the work order. */
function nextQuestion() {
  const v = state.values
  const chat = state.mode === 'chat'
  if (!v.asset) {
    set({ stage: 'details' })
    lumen.post({ kind: 'lumen', text: 'Which asset is this on? That lets me fill in the location too.', chips: [...ASSETS.slice(0, 4).map((a) => a.name)] })
    return
  }
  if (!v.assignee || !v.dueDate) {
    set({ stage: 'details' })
    lumen.post({
      kind: 'lumen',
      text: chat ? 'Here’s the draft (open the card to see it in the full form). Who should handle it, and when does it need to be done?' : 'I’ve filled in what I could from that. Who should handle it, and when does it need to be done?',
      chips: ['Assign to Marcus Lee, due tomorrow', 'Mechanical team, due Friday', 'Leave it unassigned, due next week'],
    })
    return
  }
  set({ stage: 'review' })
  const tweak = v.priority === 'High' ? 'Make it medium priority' : 'Make it high priority'
  lumen.post(chat
    ? { kind: 'lumen', text: 'That’s everything I need. Want me to create it?', buttons: ['Create work order'], chips: [tweak, 'Discard'] }
    : { kind: 'lumen', text: 'That’s everything. Take a look at the form: you can edit any field yourself, tell me what to change, or I can create it now.', buttons: ['Looks good, create it'], chips: [tweak, 'Change the due date to Monday'] })
}

/* ── Reading a message (rules, not a model: enough for the prototype) ── */

function sentence(text: string) {
  const t = text.trim().replace(/\s+/g, ' ')
  const s = t.charAt(0).toUpperCase() + t.slice(1)
  return /[.!?]$/.test(s) ? s : `${s}.`
}

function titleFrom(text: string, asset: string): string {
  const on = asset ? ` on ${asset}` : ''
  const fluid = text.match(/\b(oil|water|hydraulic|coolant|refrigerant|air|gas|steam)\b/i)?.[1]?.toLowerCase()
  if (/leak/i.test(text)) return `Fix ${fluid ? `${fluid} ` : ''}leak${on}`
  const wont = text.match(/won[’']?t (close|open|start|turn on|stop|lock)/i)
  if (wont) return `Repair ${asset || 'equipment'}: won’t ${wont[1].toLowerCase()}`
  const noise = text.match(/(grinding|squealing|squeaking|rattling|knocking|vibration|vibrating|noise)/i)
  if (noise) return `Investigate ${noise[1].toLowerCase() === 'noise' ? 'noise' : `${noise[1].toLowerCase()} noise`}${on}`
  if (/overheat|too hot|running hot/i.test(text)) return `Investigate overheating${on}`
  if (/inspect/i.test(text)) return `Inspect ${asset || 'equipment'}`
  const replace = text.match(/replace (?:the )?([\w#\s-]+?)(?:\s+(?:on|in|at|for)\b|[,.]|$)/i)
  if (replace) return `Replace ${replace[1].trim()}${on}`
  if (/broken|not working|down|stopped|fail|tripp/i.test(text)) return `Repair ${asset || 'equipment'}`
  const first = text.split(/[.,;!?]/)[0].trim().replace(/^(it[’']?s|it is|its|the|there[’']?s)\s+/i, '')
  // with an asset known, lead with it: "Conveyor #3: belt slipping under load"
  const t = asset ? `${asset}: ${first.charAt(0).toLowerCase()}${first.slice(1)}` : first.charAt(0).toUpperCase() + first.slice(1)
  return t.length > 60 ? `${t.slice(0, 57)}…` : t
}

function addDays(n: number) { const d = new Date(); d.setDate(d.getDate() + n); return d }
function iso(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
function nextWeekday(name: string) { const target = WEEKDAYS.indexOf(name); const d = new Date(); let n = (target - d.getDay() + 7) % 7; if (n === 0) n = 7; return addDays(n) }


function extract(text: string, current: WODraft, describing: boolean): Partial<WODraft> {
  const out: Partial<WODraft> = {}
  const t = text.toLowerCase()

  const asset = ASSETS.find((a) => a.match.test(text) || t === a.name.toLowerCase())
  if (asset) { out.asset = asset.name; if (!current.location || describing) out.location = asset.location }
  const location = LOCATIONS.find((l) => t.includes(l.toLowerCase()) || (l.includes('·') && t.includes(l.split(' · ')[1].toLowerCase())))
  if (location && !asset) out.location = location

  const explicit = t.match(/\b(high|medium|low)\b(?=\s*(?:priority|prio))|priority\s*(?:to\s*|as\s*)?(high|medium|low)|make it (high|medium|low)/)
  if (explicit) out.priority = cap(explicit[1] ?? explicit[2] ?? explicit[3])
  else if (/\b(urgent|asap|emergency|critical|right away|immediately)\b/.test(t)) out.priority = 'High'
  else if (/\b(no rush|whenever|not urgent)\b/.test(t)) out.priority = 'Low'
  else if (describing) out.priority = /leak|fire|safety|stopped|down\b|won[’']?t/.test(t) ? 'High' : 'Medium'

  if (describing) {
    out.title = titleFrom(text, out.asset ?? current.asset)
    out.description = sentence(text)
    out.category = /electric|wiring|breaker|panel|power/.test(t) ? 'Electrical'
      : /fire|safety|hazard|slippery|trip hazard/.test(t) ? 'Safety'
      : /inspect/.test(t) ? 'Inspection'
      : /filter|lubric|clean|routine/.test(t) ? 'Preventative'
      : /upgrade|install|firmware/.test(t) ? 'Upgrade'
      : 'Damage'
    out.duration = /leak|replace/.test(t) ? '2 h' : '1 h'
  }
  const title = text.match(/(?:call it|title(?: it)?|rename it(?: to)?)\s*[:“"]?\s*([^”"]+)/i)
  if (title) out.title = title[1].trim()

  const person = ASSIGNEES.find((a) => t.includes(a.toLowerCase()) || t.includes(a.split(' ')[0].toLowerCase()))
  if (/unassigned/.test(t)) out.assignee = 'Unassigned'
  else if (person && person !== 'Unassigned') out.assignee = person

  if (/\btoday\b/.test(t)) out.dueDate = iso(new Date())
  else if (/\btomorrow\b/.test(t)) out.dueDate = iso(addDays(1))
  else if (/\bnext week\b/.test(t)) out.dueDate = iso(addDays(7))
  else if (/\bthis week\b|\bend of (the )?week\b/.test(t)) out.dueDate = iso(nextWeekday('friday'))
  else {
    const day = WEEKDAYS.find((d) => t.includes(d))
    if (day) out.dueDate = iso(nextWeekday(day))
    const inDays = t.match(/in (\d+) days?/)
    if (inDays) out.dueDate = iso(addDays(Number(inDays[1])))
  }

  const hours = t.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?)\b/)
  const mins = t.match(/(\d+)\s*(?:m|min|mins|minutes)\b/)
  if (hours) out.duration = `${hours[1]} h`
  else if (mins) out.duration = `${mins[1]} min`

  return out
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
