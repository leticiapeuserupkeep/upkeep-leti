'use client'

import { useCallback, useEffect, useRef } from 'react'
import { lumen, useLumenConversation, type LumenPanel } from '@/app/lib/lumen/conversation'
import type { LumenPageContext } from '@/app/lib/ranger/lumenContext'

/**
 * The behaviour of the one Lumen conversation, shared by the drawer (LumenDock) and the full-page Chat view: the same messages, task
 * progress and unsent draft (all in app/lib/lumen/conversation.ts), Lumen always asking first, and sending as simulated work with next steps.
 */
export function useLumenChat({ context, appId, visible }: { context: LumenPageContext; appId: string | null; visible: boolean }) {
  const { messages, busy, draft } = useLumenConversation()

  // Lumen starts the conversation itself: the first time it is on screen it already has a question with options (never waits for a prompt).
  useEffect(() => {
    if (visible && messages.length === 0 && !appId) lumen.ask(`${context.blurb} Where should I start?`, context.asks)
  }, [visible, messages.length, appId, context])

  const outcome = () => (appId ? 'Done, I’ve updated it' : 'On it, I’ll let you know when it’s ready')
  // ...and after every answer it offers the next steps, so the user mostly picks instead of typing.
  const followUps = appId ? ['Show me what changed', 'Do the same for another section', 'Undo that'] : ['Show me the result', 'Open it as an app', 'Set this up to repeat every week']
  const send = useCallback((value: string, result?: LumenPanel) => {
    const t = value.trim()
    if (!t) return
    lumen.setDraft('')
    lumen.send(t, outcome, followUps, result)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId])

  return { messages, busy, draft, setDraft: lumen.setDraft, send }
}

/**
 * Remembers where the conversation is scrolled to and puts it back when it comes on screen again (a drawer opening, the Chat page
 * mounting); new messages bring the view to the end. Returns the props for the scrolling element.
 */
export function useLumenScroll(visible: boolean, messageCount: number) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useRef(messageCount)

  useEffect(() => {
    if (!visible) return
    const frame = requestAnimationFrame(() => {
      const el = ref.current
      if (!el) return
      const saved = lumen.getScroll()
      el.scrollTop = saved ?? el.scrollHeight
    })
    return () => cancelAnimationFrame(frame)
  }, [visible])

  useEffect(() => {
    if (messageCount > seen.current) {
      lumen.setScroll(null)
      requestAnimationFrame(() => ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' }))
    }
    seen.current = messageCount
  }, [messageCount])

  const onScroll = useCallback(() => {
    const el = ref.current
    if (!el || !visible) return
    const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 24
    lumen.setScroll(atEnd ? null : el.scrollTop)
  }, [visible])

  return { scrollRef: ref, onScroll }
}
