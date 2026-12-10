'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { connectRangerFrame, disconnectRangerFrame } from '@/app/lib/ranger/bridge'

/** Height of UpKeep's top bar: while an app is open the frame is pulled up by this much, so the app's actions can sit in the bar. */
const TOP_BAR_H = 60
/** The app's action buttons (favorite, Edit, ⋮) sit at the right of the top strip; that much of the strip stays interactive. */
const ACTIONS_W = 260

/** A Ranger screen filling UpKeep's content area. The page hides its own sidebar when it sees data-ranger-frame;
 * Ranger's chat then talks to UpKeep's sidebar through app/lib/ranger/bridge.ts.
 * While an app is open (`app-mode` on the page's #app) the frame then starts at the window's top edge, with the
 * top-bar area left to UpKeep (title, sidebar toggle) except the app's actions at the right.
 * The app's chat is UpKeep's Lumen drawer (see LumenDock), not part of this page. */
export function RangerFrame({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [full, setFull] = useState(false)

  useEffect(() => disconnectRangerFrame, [])
  const observer = useRef<MutationObserver | null>(null)
  useEffect(() => () => observer.current?.disconnect(), [])
  const watchApp = useCallback(() => {
    if (ref.current?.contentWindow) connectRangerFrame(ref.current.contentWindow)
    observer.current?.disconnect()
    const doc = ref.current?.contentDocument
    const app = doc?.getElementById('app')
    if (!doc || !app) return
    const sync = () => {
      const open = app.classList.contains('app-mode')
      doc.documentElement.classList.toggle('drawer-full', open)
      setFull(open)
    }
    observer.current = new MutationObserver(sync)
    observer.current.observe(app, { attributes: true, attributeFilter: ['class'] })
    sync()
  }, [])
  // The frame may have finished loading before React attached onLoad (server-rendered iframe).
  // (An iframe that hasn't started loading its page yet reports its blank initial document as "complete": connecting to that would hand a
  // waiting command, like opening an app, to a page that is about to be replaced and lose it.)
  useEffect(() => {
    const doc = ref.current?.contentDocument
    if (doc?.readyState === 'complete' && doc.URL !== 'about:blank') watchApp()
  }, [watchApp])

  return (
    <iframe
      ref={ref}
      onLoad={watchApp}
      data-ranger-frame
      src={src}
      title={title}
      className="block w-full flex-1 min-h-0 border-0 bg-transparent"
      style={
        full
          ? {
              marginTop: -TOP_BAR_H,
              clipPath: `polygon(0 ${TOP_BAR_H}px, calc(100% - ${ACTIONS_W}px) ${TOP_BAR_H}px, calc(100% - ${ACTIONS_W}px) 0, 100% 0, 100% 100%, 0 100%)`,
              transition: 'clip-path 320ms cubic-bezier(0.32, 0.72, 0, 1)',
            }
          : undefined
      }
    />
  )
}
