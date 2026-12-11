'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { RANGER_CHAT_PATH, sendRangerCommand, useRangerNav, type RangerCommand } from '@/app/lib/ranger/bridge'
import { APPS_CATALOG_IDEAS, appIdeas, lumenContextFor } from '@/app/lib/ranger/lumenContext'
import { lumen, useLumenConversation, type LumenPanel } from '@/app/lib/lumen/conversation'
import { useLumenChat, useLumenScroll } from '@/app/components/ranger/LumenConversation'
import { resultFor } from '@/app/lib/lumen/results'
import { LumenThread } from '@/app/components/ranger/LumenThread'
import { LumenComposer, LumenBot, LumenDrawer, LumenHeaderMenu, LumenStatusLine } from '@/app/components/ranger/LumenDrawer'
import { LumenSidePanel } from '@/app/components/ranger/LumenSidePanel'
import { LumenWelcome } from '@/app/components/ranger/LumenWelcome'
import { useWODraft, woDraft } from '@/app/lib/lumen/workOrderDraft'
import { answerProcQuery, isPurchaseIntent, matchProcQuery, prDraft, procurementArrival } from '@/app/lib/lumen/purchaseRequest'
import { useProcurement } from '@/app/lib/procurement'
import { allWorkOrders, applyFilter, matchListQuery, setWorkOrderFilter, type WorkOrderFilter, type WorkOrderQuery } from '@/app/lib/workOrders'

/** True while the page itself shows an AI box (anything marked data-ai-composer, e.g. Nova's panel), so Lumen's drawer steps aside. */
function useAiComposerOnPage() {
  const [present, setPresent] = useState(false)
  useEffect(() => {
    const check = () => setPresent(document.querySelector('[data-ai-composer]') !== null)
    check()
    const observer = new MutationObserver(check)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-ai-composer'] })
    return () => observer.disconnect()
  }, [])
  return present
}

/**
 * Lumen's drawer, on every page. It is opened from the "Lumen" button in the sidebar (see RangerNav) and shows the one ongoing
 * conversation (app/lib/lumen/conversation.ts): closing only hides it, reopening resumes it. On Ranger it exists only while an app is open,
 * where Lumen asks what to change in that app; Ranger's chat page has its own full-screen conversation.
 */
export function LumenDock() {
  const pathname = usePathname()
  const router = useRouter()
  const nav = useRangerNav()
  const { open, messages, panel } = useLumenConversation()
  const [wave, setWave] = useState(0)
  const lastPanel = useRef<LumenPanel | null>(null)
  const aiOnPage = useAiComposerOnPage()
  const context = lumenContextFor(pathname)

  const onRanger = pathname.startsWith('/ranger')
  const appId = onRanger && nav.openApp && nav.openApp !== 'market' ? nav.openApp : null
  const appName = [...nav.favorites, ...nav.recent].find((a) => a.id === appId)?.name ?? 'this app'
  // The app's Edit button (inside Ranger's page) opens the drawer with that app's question and suggestions.
  const appNameRef = useRef(appName)
  useEffect(() => { appNameRef.current = appName })
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'ranger:edit') return
      lumen.ask(`What changes would you like to make to ${appNameRef.current}?`, Array.isArray(e.data.suggestions) ? e.data.suggestions : [])
      lumen.open()
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Leaving the full-page Chat for another section (an app, Work Orders, Scheduler…) collapses it into the drawer on the left.
  const wasOnChat = useRef(false)
  useEffect(() => { lumen.closePanel() }, [pathname])   // going to another page closes what was open beside the chat
  useEffect(() => {
    if (wasOnChat.current && pathname !== '/chat') { lumen.setOrigin(null); lumen.closePanel(); if (lumen.takeCloseOnLeave()) lumen.close(); else lumen.open() }
    if (pathname === '/chat') lumen.markIntroduced()
    wasOnChat.current = pathname === '/chat'
  }, [pathname])
  // A card that leads to a page (a created work order) opens its page, then shows itself there once the page has arrived
  // (after the effects above, which close whatever was open on the way).
  const pendingPanel = useRef<LumenPanel | null>(null)
  useEffect(() => {
    const card = pendingPanel.current
    if (card && pathname === '/work-orders') { pendingPanel.current = null; lumen.openPanel(card) }
  }, [pathname])

  // The one Lumen surface: the full-size Chat on /chat, the drawer beside any other section (Ranger's own chat page excepted;
  // its Apps catalog counts as a section). It is the same element in both, so going between them is a single smooth motion.
  const onChat = pathname === '/chat'
  const shown = onChat || (open && !aiOnPage && !(onRanger && !nav.openApp))
  useEffect(() => { if (shown) setWave((n) => n + 1) }, [shown])

  // The drawer never opens empty or waits for a prompt: it carries the earlier chat, and every time the user arrives at a section
  // (a page, an app, the Apps catalog) Lumen proactively says what it could change or improve there, as options to pick.
  const sectionKey = onRanger ? `ranger:${nav.openApp ?? 'chat'}` : pathname
  useEffect(() => {
    if (!shown || onChat) return
    lumen.seedHistory()
    if (!lumen.announce(sectionKey)) return
    if (appId) lumen.ask(`Looking at ${appName}, here’s what I’d improve:`, appIdeas(appName))
    else if (onRanger) lumen.ask('Looking at your apps, here’s what I’d improve:', APPS_CATALOG_IDEAS)
    else if (pathname.startsWith('/procurement')) procurementArrival()   // what needs attention here, as cards
    else lumen.ask(`Looking at ${context.page}, here’s what I’d improve:`, context.ideas)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, onChat, sectionKey])

  // What Lumen can see right now (the page beside the drawer), shown in its header and kept current as the user moves around.
  const form = useWODraft()
  const proc = useProcurement()
  const onProcurement = pathname.startsWith('/procurement')
  const viewing = form.open && pathname.startsWith('/work-orders') ? 'New Work Order'
    : onProcurement && proc.view.kind === 'request' ? (proc.quotesOpen ? 'Request quotes' : 'New Purchase Request')
    : onProcurement && proc.view.kind === 'po' ? proc.view.id
    : appId ? appName
    : onRanger ? 'Apps'
    : context.page !== 'UpKeep' ? context.page : null

  // A chat draft can move to the full form (on the Work Orders page): the drawer lends the router.
  useEffect(() => {
    woDraft.registerNavigate((path) => router.push(path))
    lumen.setNavigator((path) => router.push(path))
    return () => { woDraft.registerNavigate(null); lumen.setNavigator(null) }
  }, [router])

  const chat = useLumenChat({ context: onChat ? lumenContextFor('/') : context, appId, visible: shown && onChat })
  const { scrollRef, onScroll } = useLumenScroll(shown, messages.length)
  const expand = () => { lumen.setOrigin(pathname); router.push('/chat') }
  // What Lumen makes (an artifact, an app, a work order) shows up in the thread as a card; clicking the card opens it beside the chat.
  // A page flow Lumen is helping with (e.g. the New Work Order form) takes what the user sends first.
  const pick = (text: string) => {
    if (!text.trim() || chat.busy) return
    if (lumen.handle(text.trim())) { lumen.setDraft(''); return }
    // "Show me on-hold work orders": the answer is a list card in the chat (clicking it opens the filtered list).
    const query = matchListQuery(text.trim())
    if (query) { lumen.setDraft(''); answerListQuery(text.trim(), query); return }
    // "I need to create a work order…": Lumen drafts it right here in the chat, no form.
    // Procurement: "which POs are waiting for my approval?" → a list card; "we need 2 seal kits…" → a purchase request drafted in the chat.
    const procQuery = matchProcQuery(text.trim())
    if (procQuery) { lumen.setDraft(''); void answerProcQuery(text.trim(), procQuery); return }
    if (isPurchaseIntent(text.trim())) { lumen.setDraft(''); prDraft.start(text.trim()); return }
    if (woDraft.isCreateIntent(text.trim())) { lumen.setDraft(''); woDraft.startInChat(text.trim()); return }
    chat.send(text, resultFor(text))
  }
  // Lumen never moves the right-hand side by itself: its cards do, when clicked. A created work order opens on Work Orders; a list opens
  // the Work Orders list with its filter. Other cards (artifacts, apps) open beside the chat.
  const openList = (filter: WorkOrderFilter) => {
    setWorkOrderFilter(filter)
    lumen.closePanel()
    lumen.markAnnounced('/work-orders')   // the card is the context; no generic suggestions on arrival
    if (pathname !== '/work-orders') router.push('/work-orders')
  }
  const openCard = (card: LumenPanel) => {
    if (card.kind === 'work-order' && card.workOrder && pathname !== '/work-orders') {
      setWorkOrderFilter({})
      lumen.markAnnounced('/work-orders')
      pendingPanel.current = card
      router.push('/work-orders')
      return
    }
    lumen.openPanel(card)   // on any page: the panel slides over the content beside the drawer, nothing is reloaded
  }
  if (panel) lastPanel.current = panel   // kept while the panel slides out, so it doesn't go blank mid-motion
  const welcome = onChat && !messages.some((m) => m.kind === 'user')   // before the user has said anything, the Chat is Lumen's welcome

  const goToRanger = (command: RangerCommand) => {
    if (!sendRangerCommand(command) && pathname !== RANGER_CHAT_PATH) router.push(RANGER_CHAT_PATH)
    lumen.close()
  }

  return (
    <>
    <LumenDrawer
      open={shown}
      onClose={onChat ? () => lumen.closePanel() : () => lumen.close()}
      onExpand={onChat ? () => lumen.closePanel() : expand}
      scrollRef={scrollRef}
      onScroll={onScroll}
      expanded={onChat && !panel}
      mascot={welcome ? undefined : <LumenBot size={80} wave={wave} noShadow />}
      headerActions={<LumenHeaderMenu />}
      footer={<>{!onChat && <LumenStatusLine viewing={viewing} working={!form.working ? null : form.mode === 'form' ? 'Filling in New Work Order…' : 'Drafting a work order…'} />}<LumenComposer value={chat.draft} onChange={chat.setDraft} onSubmit={() => pick(chat.draft)} placeholder={appId ? `Tell me what to change in ${appName}…` : 'Ask anything'} disabled={chat.busy} large={onChat && !panel} /></>}
    >
      {welcome ? <LumenWelcome wave={wave} onPick={pick} /> : (
        <>
          <LumenThread messages={messages} onPick={pick} onOpenCard={openCard} onOpenList={openList} activeCard={panel?.title} />
        </>
      )}
    </LumenDrawer>
    {lastPanel.current && <LumenSidePanel panel={lastPanel.current} open={shown && !!panel} />}
    </>
  )
}

/** Lumen answers a list question (simulated): a beat of thinking, a line, and the matching work orders as a card. */
function answerListQuery(text: string, query: WorkOrderQuery) {
  lumen.post({ kind: 'user', text })
  lumen.setBusy(true)
  const thinking = lumen.post({ kind: 'thinking' })
  window.setTimeout(() => {
    lumen.remove(thinking)
    lumen.setBusy(false)
    const items = applyFilter(allWorkOrders(), query.filter)
    if (items.length === 0) { lumen.post({ kind: 'lumen', text: `You don’t have any ${query.label} work orders right now.` }); return }
    lumen.post({ kind: 'lumen', text: `You have ${items.length} ${query.label} work order${items.length === 1 ? '' : 's'}. Open the list to work with ${items.length === 1 ? 'it' : 'them'}.` })
    const label = query.label.charAt(0).toUpperCase() + query.label.slice(1)
    lumen.post({
      kind: 'list', title: `${label} work orders`, filter: query.filter,
      items: items.map((wo) => ({ number: wo.woNumber, title: wo.title, status: wo.status, priority: wo.priority, due: wo.dueDate })),
    })
  }, 1100)
}
