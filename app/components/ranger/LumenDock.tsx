'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { RANGER_CHAT_PATH, sendRangerCommand, useRangerNav, type RangerCommand } from '@/app/lib/ranger/bridge'
import { APPS_CATALOG_IDEAS, appIdeas, lumenContextFor } from '@/app/lib/ranger/lumenContext'
import { lumen, useLumenConversation, type LumenPanel } from '@/app/lib/lumen/conversation'
import { useLumenChat, useLumenScroll } from '@/app/components/ranger/LumenConversation'
import { resultFor } from '@/app/lib/lumen/results'
import { LumenThread } from '@/app/components/ranger/LumenThread'
import { LumenComposer, LumenBot, LumenDrawer, LumenHeaderMenu } from '@/app/components/ranger/LumenDrawer'
import { LumenSidePanel } from '@/app/components/ranger/LumenSidePanel'
import { LumenWelcome } from '@/app/components/ranger/LumenWelcome'

/** The section Lumen last made suggestions for (module-level: the dock outlives page changes, and a remount must not repeat them). */
let lastAnnounced: string | null = null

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
    if (sectionKey === lastAnnounced) return
    lastAnnounced = sectionKey
    if (appId) lumen.ask(`Looking at ${appName}, here’s what I’d improve:`, appIdeas(appName))
    else if (onRanger) lumen.ask('Looking at your apps, here’s what I’d improve:', APPS_CATALOG_IDEAS)
    else lumen.ask(`Looking at ${context.page}, here’s what I’d improve:`, context.ideas)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, onChat, sectionKey])

  const chat = useLumenChat({ context: onChat ? lumenContextFor('/') : context, appId, visible: shown && onChat })
  const { scrollRef, onScroll } = useLumenScroll(shown, messages.length)
  const expand = () => { lumen.setOrigin(pathname); router.push('/chat') }
  // What Lumen makes (an artifact, an app, a work order) shows up in the thread as a card; clicking the card opens it beside the chat.
  const pick = (text: string) => chat.send(text, resultFor(text))
  const openCard = (card: LumenPanel) => {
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
      footer={<LumenComposer value={chat.draft} onChange={chat.setDraft} onSubmit={() => pick(chat.draft)} placeholder={appId ? `Tell me what to change in ${appName}…` : 'Ask anything'} disabled={chat.busy} large={onChat && !panel} />}
    >
      {welcome ? <LumenWelcome wave={wave} onPick={pick} /> : (
        <>
          <LumenThread messages={messages} onPick={pick} onOpenCard={openCard} activeCard={panel?.title} />
        </>
      )}
    </LumenDrawer>
    {lastPanel.current && <LumenSidePanel panel={lastPanel.current} open={shown && !!panel} />}
    </>
  )
}
