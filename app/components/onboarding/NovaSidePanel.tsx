'use client'

import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { LumenChip, LumenComposer, LumenDrawer, LumenGreeting } from '@/app/components/ranger/LumenDrawer'
import { NovaText, NovaThinking, UserBubble } from '@/app/components/onboarding/nova/NovaPrimitives'

/** Pages listen for this to open their Nova panel (the top bar's "Ask Nova"). */
export const OPEN_NOVA_PANEL_EVENT = 'open-nova-panel'

type PanelMessage =
  | { id: number; kind: 'nova'; text: string }
  | { id: number; kind: 'user'; text: string }
  | { id: number; kind: 'thinking' }
  | { id: number; kind: 'done'; text: string }

interface NovaSidePanelProps {
  open: boolean
  onClose: () => void
  intro: string
  quickActions: string[]
  placeholder: string
  /** Creates the thing described; returns what to call it in the reply. */
  onCreate: (text: string) => string
  /** Something to create right away, as if the user had asked (e.g. a
   * suggestion card they clicked). A new `id` sends it again. */
  request?: { text: string; id: number } | null
  /** Nova started creating it — e.g. to show a placeholder row in the list. */
  onCreating?: (text: string) => void
}

/** Nova in a side panel: describe something (or pick a suggestion) and it
 * gets created in the page behind, which stays fully visible. */
export function NovaSidePanel({ open, onClose, intro, quickActions, placeholder, onCreate, request, onCreating }: NovaSidePanelProps) {
  // Mounts off-screen first so the slide-in actually animates.
  const [visible, setVisible] = useState(false)
  const [value, setValue] = useState('')
  const [messages, setMessages] = useState<PanelMessage[]>([])
  const [busy, setBusy] = useState(false)
  const nextId = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(open))
    if (open) {
      setMessages(m => (m.length ? m : [{ id: ++nextId.current, kind: 'nova', text: intro }]))
      window.setTimeout(() => inputRef.current?.focus(), 350)
    }
    return () => cancelAnimationFrame(frame)
  }, [open, intro])

  function send(text: string) {
    const t = text.trim()
    if (!t || busy) return
    setValue('')
    setBusy(true)
    const thinkingId = ++nextId.current
    setMessages(m => [...m, { id: ++nextId.current, kind: 'user', text: t }, { id: thinkingId, kind: 'thinking' }])
    onCreating?.(t)
    window.setTimeout(() => {
      const name = onCreate(t)
      setMessages(m => [...m.filter(x => x.id !== thinkingId), { id: ++nextId.current, kind: 'done', text: name }])
      setBusy(false)
    }, 1800)
  }

  // Send a requested item once the panel has slid in.
  const sendRef = useRef(send)
  useEffect(() => { sendRef.current = send })
  useEffect(() => {
    if (!request) return
    const t = window.setTimeout(() => sendRef.current(request.text), 450)
    return () => window.clearTimeout(t)
  }, [request])

  // The sidebar's Lumen button toggles whichever Lumen drawer is open: here, it hides this one.
  useEffect(() => {
    const hide = () => { if (open) onClose() }
    window.addEventListener('lumen:toggle', hide)
    return () => window.removeEventListener('lumen:toggle', hide)
  }, [open, onClose])

  // Stay mounted while the drawer folds away, then unmount.
  const [mounted, setMounted] = useState(open)
  useEffect(() => {
    if (open) { setMounted(true); return }
    const t = window.setTimeout(() => setMounted(false), 450)
    return () => window.clearTimeout(t)
  }, [open])
  if (!mounted) return null

  return (
    <LumenDrawer
      open={visible}
      onClose={onClose}
      coversDock
      footer={<LumenComposer value={value} onChange={setValue} onSubmit={() => send(value)} placeholder={placeholder} disabled={busy} inputRef={inputRef} />}
    >
      <LumenGreeting title="Hi Leti, I’m Lumen" wave={visible ? 1 : 0} />
      <div className="flex flex-col gap-[var(--space-md)] px-[var(--space-lg)] py-[var(--space-md)]">
        {messages.map(m => (
          <div key={m.id} className="flex flex-col nova-enter">
            {m.kind === 'nova' && <NovaText text={m.text} />}
            {m.kind === 'user' && <UserBubble>{m.text}</UserBubble>}
            {m.kind === 'thinking' && <NovaThinking labels={['Reading your request…', 'Filling in the details…']} />}
            {m.kind === 'done' && (
              <span className="flex items-start gap-1.5 text-[length:var(--font-size-base)] text-[var(--color-neutral-11)]">
                <Check size={16} className="mt-0.5 shrink-0 text-[var(--color-success)]" />
                <span>Created <span className="font-semibold">{m.text}</span></span>
              </span>
            )}
          </div>
        ))}
        {!busy && messages.length <= 1 && (
          <div className="flex flex-wrap gap-[var(--space-xs)] nova-enter">
            {quickActions.map(q => <LumenChip key={q} onClick={() => send(q)}>{q}</LumenChip>)}
          </div>
        )}
      </div>
    </LumenDrawer>
  )
}
