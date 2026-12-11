'use client'

import { useState, type ReactNode } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, Circle, Send, Sparkles, X } from 'lucide-react'
import { Button, IconButton } from '@/app/components/ui'
import { useFullPageTakeover } from '@/app/components/ranger/LumenDrawer'
import { formatNeedBy, prChecks, prDraft, prTotal, usePRDraft, approveQuotedAmount, type PRField, type Source } from '@/app/lib/lumen/purchaseRequest'
import { INVOICE_CHECK, PROVIDERS, money, procurement, useProcurement, type PORow, type POStatus } from '@/app/lib/procurement'

const LUMEN = '#710bff'
const WARN = '#ab6400'

const STATUS_STYLE: Record<POStatus, { fg: string; bg: string }> = {
  'Draft': { fg: 'var(--color-neutral-11)', bg: 'var(--color-neutral-3)' },
  'Waiting approval': { fg: WARN, bg: '#fff4d6' },
  'Approved': { fg: '#1f7a3f', bg: '#e3f6e8' },
  'Ordered': { fg: 'var(--color-accent-11)', bg: 'var(--color-accent-2)' },
  'Received': { fg: 'var(--color-neutral-11)', bg: 'var(--color-neutral-3)' },
  'Invoice to check': { fg: '#c92a2a', bg: '#ffe9e9' },
}

function StatusPill({ status }: { status: POStatus }) {
  const s = STATUS_STYLE[status]
  return <span className="inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-medium" style={{ color: s.fg, background: s.bg }}>{status}</span>
}

/* ── The list ── */

export function ProcurementList() {
  const { view, rows } = useProcurement()
  const status = view.kind === 'list' ? view.status : undefined
  const highlight = view.kind === 'list' ? view.highlight : undefined
  const [tab, setTab] = useState<'All' | 'Request' | 'Order'>('All')
  const shown = rows.filter((r) => (!status || r.status === status) && (tab === 'All' || r.kind === tab))
  return (
    <div className="flex flex-col gap-[var(--space-md)] p-[var(--space-lg)]">
      <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
        <div role="tablist" className="flex rounded-[var(--radius-xs)] bg-[var(--color-neutral-3)] p-0.5">
          {([['All', 'All'], ['Request', 'Purchase requests'], ['Order', 'Purchase orders']] as const).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)} className="h-7 cursor-pointer rounded-[var(--radius-2xs)] border-0 bg-transparent px-3 text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-9)] aria-selected:bg-[var(--surface-primary)] aria-selected:text-[var(--color-neutral-12)] aria-selected:shadow-sm">{label}</button>
          ))}
        </div>
        {status && (
          <span className="inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-legacy-md,6px)] border border-[var(--color-accent-9)] bg-[var(--color-accent-1)] px-3 text-[length:var(--font-size-sm)] font-medium text-[var(--color-accent-9)]">
            <Circle size={12} aria-hidden />Status: {status}
            <button type="button" aria-label="Remove status filter" onClick={() => procurement.show({ kind: 'list' })} className="ml-0.5 cursor-pointer border-0 bg-transparent p-0 text-inherit opacity-60 hover:opacity-100"><X size={12} aria-hidden /></button>
          </span>
        )}
        <span className="ml-auto text-[length:var(--font-size-sm)] text-[var(--color-neutral-8)]">{shown.length} of {rows.length}</span>
      </div>
      <div className="overflow-hidden rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-[var(--surface-primary)]">
        <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
          <thead>
            <tr className="border-b border-[var(--border-default)] text-left text-[12px] font-medium text-[var(--color-neutral-8)]">
              {['Number', 'Title', 'Vendor or provider', 'Site', 'Need by', 'Amount', 'Status'].map((h) => <th key={h} className={`px-[var(--space-md)] py-2 font-medium ${h === 'Amount' ? 'text-right' : ''}`}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => <Row key={r.id} r={r} highlighted={r.id === highlight} />)}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Row({ r, highlighted }: { r: PORow; highlighted: boolean }) {
  const open = r.id === 'PO-108' ? () => procurement.show({ kind: 'po', id: r.id }) : undefined
  return (
    <tr onClick={open} className={`border-b border-[var(--border-default)] last:border-b-0 ${open ? 'cursor-pointer hover:bg-[var(--color-neutral-2)]' : ''} ${highlighted ? 'lumen-row-new' : ''}`} style={highlighted ? { background: `color-mix(in srgb, ${LUMEN} 7%, #fff)` } : undefined}>
      <td className="whitespace-nowrap px-[var(--space-md)] py-2.5 font-medium text-[var(--color-accent-9)]">{r.id}</td>
      <td className="px-[var(--space-md)] py-2.5">
        <span className="block text-[var(--color-neutral-12)]">{r.title}</span>
        {r.note && <span className="block text-[12px] text-[var(--color-neutral-8)]">{r.note}</span>}
      </td>
      <td className="px-[var(--space-md)] py-2.5 text-[var(--color-neutral-11)]">{r.vendor || '—'}</td>
      <td className="whitespace-nowrap px-[var(--space-md)] py-2.5 text-[var(--color-neutral-11)]">{r.site}</td>
      <td className="whitespace-nowrap px-[var(--space-md)] py-2.5 text-[var(--color-neutral-11)]">{r.needBy ?? '—'}</td>
      <td className="whitespace-nowrap px-[var(--space-md)] py-2.5 text-right font-medium text-[var(--color-neutral-12)]">{money(r.amount)}</td>
      <td className="px-[var(--space-md)] py-2.5"><StatusPill status={r.status} /></td>
    </tr>
  )
}

/* ── A full-page takeover (the request, the PO): covers the app nav, beside the Lumen drawer ── */

function Overlay({ label, children }: { label: string; children: ReactNode }) {
  useFullPageTakeover(true)
  return (
    <section aria-label={label} className="lumen-fade-in fixed bottom-0 right-0 top-0 z-[45] flex flex-col bg-[var(--surface-canvas)]" style={{ left: 'var(--lumen-drawer-w, 0px)', transition: 'left 420ms cubic-bezier(0.32, 0.72, 0, 1)' }}>
      {children}
    </section>
  )
}

function OverlayHeader({ crumb, title, children }: { crumb: string; title: string; children?: ReactNode }) {
  return (
    <header className="flex min-h-[60px] shrink-0 items-center gap-[var(--space-md)] border-b border-[var(--border-default)] bg-[var(--surface-primary)] px-[var(--space-lg)] py-2">
      <IconButton label="Back to the list" variant="ghost" size="md" onClick={() => procurement.show({ kind: 'list' })}><ArrowLeft size={16} aria-hidden /></IconButton>
      <div className="min-w-0 flex-1">
        <p className="m-0 text-[12px] text-[var(--color-neutral-8)]">{crumb}</p>
        <h1 className="m-0 truncate text-[length:var(--font-size-md)] font-semibold text-[var(--color-neutral-12)]">{title}</h1>
      </div>
      {children}
    </header>
  )
}

/* ── The purchase request ── */

const INPUT = 'h-[var(--control-height-base)] w-full rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-[var(--space-md)] text-[length:var(--control-font-size-base)] text-[var(--color-neutral-12)] outline-none transition-[border-color,box-shadow] duration-[var(--duration-fast)] placeholder:text-[var(--color-neutral-7)] hover:border-[var(--color-accent-7)] focus:border-[var(--color-accent-7)]'

/** A field with where its value came from underneath (purple), or a question about it (amber) when Lumen guessed. */
function SourcedField({ name, label, source, active, children }: { name: string; label: string; source?: Source; active: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={`pr-${name}`} className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-12)]">{label}</label>
      <div className={`rounded-[var(--radius-xs)] ${active ? 'lumen-field-active' : ''} ${source?.check ? '[&_input]:border-[#f0b429] [&_input]:bg-[#fffaeb]' : ''}`}>{children}</div>
      {source && (
        <span className="lumen-tag-in inline-flex items-center gap-1 self-start rounded-full px-2 py-px text-[11px] font-medium" style={source.check ? { color: WARN, background: '#fff4d6' } : { color: LUMEN, background: `color-mix(in srgb, ${LUMEN} 8%, #fff)` }}>
          {source.check ? <AlertCircle size={10} aria-hidden /> : <Sparkles size={10} aria-hidden />}{source.text}
        </span>
      )}
    </div>
  )
}

export function PurchaseRequestView() {
  const s = usePRDraft()
  const { quotesOpen } = useProcurement()
  const { values: v, sources, active, attached, working } = s
  const checks = prChecks(s)
  const sourced = Object.keys(sources).length
  const toCheck = Object.values(sources).filter((x) => x?.check).length
  const text = (name: Exclude<PRField, 'lines'>, label: string, placeholder: string) => (
    <SourcedField name={name} label={label} source={sources[name]} active={active === name}>
      <input id={`pr-${name}`} value={name === 'needBy' && v.needBy ? formatNeedBy(v.needBy) : v[name]} onChange={(e) => prDraft.setField(name, e.target.value)} placeholder={placeholder} className={INPUT} readOnly={name === 'needBy' && !!v.needBy} />
    </SourcedField>
  )
  return (
    <Overlay label="New purchase request">
      <OverlayHeader crumb="Procurement / Purchase requests / New" title={v.title || 'New purchase request'}>
        <Button variant="secondary" size="md" onClick={() => procurement.show({ kind: 'list' })}>Cancel</Button>
        <Button variant="secondary" size="md">Save draft</Button>
        <Button variant="primary" size="md" disabled={!v.title || working} onClick={() => prDraft.submit()}>Submit for approval</Button>
      </OverlayHeader>
      <div className="@container min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 gap-[var(--space-lg)] px-[var(--space-lg)] py-[var(--space-lg)] @4xl:grid-cols-[1fr_300px]">
          <div className="flex min-w-0 flex-col gap-[var(--space-lg)]">
            {attached || sourced > 0 ? (
              <div className="flex items-center gap-[var(--space-sm)] rounded-[var(--radius-sm)] px-[var(--space-md)] py-[var(--space-sm)] text-[length:var(--font-size-base)] text-[var(--color-neutral-11)]" style={{ background: `color-mix(in srgb, ${LUMEN} 6%, #fff)` }}>
                <span className={`h-2 w-2 shrink-0 rounded-full ${working ? 'lumen-dot-pulse' : ''}`} style={{ background: LUMEN }} />
                {working ? <span><b style={{ color: LUMEN }}>Lumen</b> is filling in this request…</span>
                  : sourced > 0 ? <span><b style={{ color: LUMEN }}>Lumen</b> filled {sourced} values from your description. Each one shows where it came from.{toCheck > 0 && ` ${toCheck} needs your check.`}</span>
                  : <span><b style={{ color: LUMEN }}>Lumen</b> can see this request. Tell it what you need in the chat.</span>}
              </div>
            ) : (
              <div className="lumen-cta flex items-center gap-[var(--space-md)] rounded-[var(--radius-md)] p-[var(--space-md)] pl-[var(--space-lg)]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white" style={{ background: `linear-gradient(135deg, #3b00de, ${LUMEN})` }}><Sparkles size={16} aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[length:var(--font-size-base)] font-semibold text-[var(--color-neutral-12)]">Describe it, Lumen fills it in</span>
                  <span className="block text-[length:var(--font-size-sm)] text-[var(--color-neutral-9)]">It pulls from your assets, parts, vendors, providers and budgets.</span>
                </span>
                <button type="button" onClick={() => prDraft.attach()} className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius-xs)] border-0 px-3 text-[length:var(--font-size-base)] font-medium text-white hover:brightness-110" style={{ background: `linear-gradient(135deg, #3b00de, ${LUMEN})` }}><Sparkles size={14} aria-hidden />Describe it to Lumen</button>
              </div>
            )}

            <Card title="Details">
              <div className="grid grid-cols-1 gap-[var(--space-md)] md:grid-cols-2">
                {text('location', 'Location', 'Site')}
                {text('asset', 'Asset', 'Which asset is this for?')}
                {text('workOrder', 'Work order', 'Link a work order')}
                {text('needBy', 'Need by', 'When do you need it?')}
              </div>
            </Card>
            <Card title="Accounting">
              <div className="grid grid-cols-1 gap-[var(--space-md)] md:grid-cols-2">
                {text('glCode', 'GL code', 'GL code')}
                {text('budget', 'Budget', 'Budget')}
              </div>
            </Card>
            <Card title="Items">
              <div className={`rounded-[var(--radius-xs)] ${active === 'lines' ? 'lumen-field-active' : ''}`}>
                <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
                  <thead>
                    <tr className="border-b border-[var(--border-default)] text-left text-[12px] text-[var(--color-neutral-8)]">
                      {['Item', 'Type', 'Qty', 'Vendor or provider', 'Unit price', 'Total'].map((h) => <th key={h} className={`py-2 pr-[var(--space-sm)] font-medium ${h === 'Total' ? 'text-right' : ''}`}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {v.lines.length === 0 && <tr><td colSpan={6} className="py-[var(--space-lg)] text-center text-[var(--color-neutral-8)]">No items yet</td></tr>}
                    {v.lines.map((l, i) => (
                      <tr key={l.item} className="border-b border-[var(--border-default)] align-top last:border-b-0">
                        <td className="py-2.5 pr-[var(--space-sm)]">
                          <span className="block font-medium text-[var(--color-neutral-12)]">{l.item}</span>
                          {l.note && (l.type === 'Part'
                            ? <span className="lumen-tag-in mt-1 inline-flex items-center gap-1 rounded-full px-2 py-px text-[11px] font-medium" style={{ color: LUMEN, background: `color-mix(in srgb, ${LUMEN} 8%, #fff)` }}><Sparkles size={10} aria-hidden />{l.note}</span>
                            : <span className="block text-[12px] text-[var(--color-neutral-8)]">{l.note}</span>)}
                        </td>
                        <td className="py-2.5 pr-[var(--space-sm)] text-[var(--color-neutral-11)]">{l.type}</td>
                        <td className="py-2.5 pr-[var(--space-sm)]">
                          {l.qty === null ? '–' : l.type === 'Part'
                            ? <input aria-label={`Quantity of ${l.item}`} type="number" min={1} value={l.qty} onChange={(e) => prDraft.setQty(i, Math.max(1, Number(e.target.value) || 1))} className="h-7 w-14 rounded-[var(--radius-2xs)] border border-[var(--border-default)] px-1.5" />
                            : l.qty}
                          {l.updated && <span className="lumen-tag-in mt-1 block w-fit rounded-full bg-[#e3f6e8] px-1.5 text-[11px] font-medium text-[#1f7a3f]">Just updated</span>}
                        </td>
                        <td className="py-2.5 pr-[var(--space-sm)] text-[var(--color-neutral-11)]">
                          {l.type === 'Service'
                            ? (l.quote === 'requested'
                              ? <span className="text-[12px]">Quotes requested from {s.quoteTo.length}</span>
                              : <Button variant="secondary" size="sm" onClick={() => procurement.setQuotesOpen(true)}>Request quotes</Button>)
                            : l.vendor}
                        </td>
                        <td className="py-2.5 pr-[var(--space-sm)] text-[var(--color-neutral-11)]">
                          {l.quote ? <span className="rounded-full bg-[#fff4d6] px-2 py-0.5 text-[12px] font-medium" style={{ color: WARN }}>{l.quote === 'requested' ? 'Waiting on quotes' : 'Quote needed'}</span> : l.unit !== null ? money(l.unit) : <span className="text-[var(--color-neutral-8)]">Added at order</span>}
                        </td>
                        <td className="py-2.5 text-right font-medium text-[var(--color-neutral-12)]">{l.qty && l.unit ? money(l.qty * l.unit) : <span className="font-normal text-[var(--color-neutral-8)]">{l.type === 'Other cost' ? 'Not coded' : '–'}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {v.lines.length > 0 && <p className="m-0 mt-[var(--space-sm)] text-right text-[length:var(--font-size-base)] text-[var(--color-neutral-11)]">Subtotal (parts) <b className="ml-3 text-[var(--color-neutral-12)]">{money(prTotal(v))}</b></p>}
              </div>
            </Card>
          </div>

          <aside className="flex flex-col gap-[var(--space-md)]">
            <div className="rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-[var(--surface-primary)] p-[var(--space-md)]">
              <h2 className="m-0 mb-[var(--space-sm)] text-[length:var(--font-size-base)] font-semibold text-[var(--color-neutral-12)]">Before you submit</h2>
              {checks.length === 0 ? <p className="m-0 text-[length:var(--font-size-sm)] text-[var(--color-neutral-8)]">Lumen checks the budget, GL code, dates and quotes as the request fills in.</p> : (
                <ul className="m-0 flex list-none flex-col gap-[var(--space-sm)] p-0">
                  {checks.map((c) => (
                    <li key={c.label} className="flex items-start gap-[var(--space-sm)] text-[length:var(--font-size-sm)] text-[var(--color-neutral-11)]">
                      {c.tone === 'ok' ? <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-[var(--color-success)]" /> : <AlertCircle size={14} aria-hidden className="mt-0.5 shrink-0" style={{ color: WARN }} />}
                      <span>{c.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="m-0 px-1 text-[12px] leading-5 text-[var(--color-neutral-8)]">Change anything here, or tell <span style={{ color: LUMEN }}>Lumen</span> in the chat: “make it 3”, “switch to Grainger”, “next Friday”.</p>
          </aside>
        </div>
      </div>
      {quotesOpen && <QuoteRequestSheet />}
    </Overlay>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-[var(--surface-primary)] p-[var(--space-lg)]">
      <h2 className="m-0 mb-[var(--space-md)] text-[length:var(--font-size-md)] font-semibold text-[var(--color-neutral-12)]">{title}</h2>
      {children}
    </div>
  )
}

/** Request quotes for the service line: the providers Lumen suggests (pre-ticked), the scope it drafted, and what providers see. */
function QuoteRequestSheet() {
  const s = usePRDraft()
  const service = s.values.lines.find((l) => l.type === 'Service')
  return (
    <div className="lumen-fade-in absolute bottom-0 right-0 top-0 z-10 flex w-[440px] max-w-full flex-col border-l border-[var(--border-default)] bg-[var(--surface-primary)] shadow-[-8px_0_24px_rgba(0,0,0,0.06)]">
      <header className="flex items-start gap-[var(--space-md)] border-b border-[var(--border-default)] p-[var(--space-lg)]">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[length:var(--font-size-md)] font-semibold text-[var(--color-neutral-12)]">Request quotes: {service?.item ?? 'service'}</h2>
          <p className="m-0 mt-0.5 text-[length:var(--font-size-sm)] text-[var(--color-neutral-8)]">Providers answer in their Provider Portal. Quotes come back to this request.</p>
        </div>
        <IconButton label="Close" variant="ghost" size="md" onClick={() => procurement.setQuotesOpen(false)}><X size={16} aria-hidden /></IconButton>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-[var(--space-lg)] overflow-y-auto p-[var(--space-lg)]">
        <div className="flex flex-col gap-[var(--space-sm)]">
          <span className="inline-flex items-center gap-1.5 text-[length:var(--font-size-sm)] font-semibold text-[var(--color-neutral-12)]"><Sparkles size={13} aria-hidden style={{ color: LUMEN }} />Providers Lumen suggests</span>
          {PROVIDERS.map((p) => {
            const on = s.quoteTo.includes(p.name)
            return (
              <label key={p.name} className="flex cursor-pointer items-start gap-[var(--space-sm)] rounded-[var(--radius-sm)] border p-[var(--space-md)]" style={{ borderColor: on ? `color-mix(in srgb, ${LUMEN} 35%, #fff)` : 'var(--border-default)', background: on ? `color-mix(in srgb, ${LUMEN} 4%, #fff)` : undefined }}>
                <input type="checkbox" checked={on} onChange={() => prDraft.toggleProvider(p.name)} className="mt-1" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[length:var(--font-size-base)] font-semibold text-[var(--color-neutral-12)]">{p.name}</span>
                  <span className="block text-[length:var(--font-size-sm)] text-[var(--color-neutral-9)]">{p.reason}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {p.tags.map((t) => <span key={t.text} className="rounded-full px-1.5 py-px text-[11px] font-medium" style={t.tone === 'warn' ? { color: WARN, background: '#fff4d6' } : t.tone === 'ok' ? { color: '#1f7a3f', background: '#e3f6e8' } : { color: LUMEN, background: `color-mix(in srgb, ${LUMEN} 8%, #fff)` }}>{t.text}</span>)}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-[length:var(--font-size-sm)] font-semibold text-[var(--color-neutral-12)]">Scope of work</span>
          <textarea rows={5} value={s.quoteScope} onChange={(e) => prDraft.setScope(e.target.value)} className={`${INPUT} h-auto resize-none py-2 leading-5`} />
          <span className="self-start rounded-full px-2 py-px text-[11px] font-medium" style={{ color: LUMEN, background: `color-mix(in srgb, ${LUMEN} 8%, #fff)` }}>drafted by Lumen from your description and the asset</span>
        </label>
        <div className="flex flex-col gap-1.5 text-[length:var(--font-size-sm)] text-[var(--color-neutral-11)]">
          <span className="font-semibold text-[var(--color-neutral-12)]">Share with providers</span>
          {['Asset details and photos', 'Recent work orders on this asset', 'Part we supply (SK-220)'].map((x) => <label key={x} className="flex items-center gap-2"><input type="checkbox" defaultChecked />{x}</label>)}
        </div>
      </div>
      <footer className="flex justify-end gap-[var(--space-sm)] border-t border-[var(--border-default)] p-[var(--space-md)]">
        <Button variant="secondary" size="md" onClick={() => procurement.setQuotesOpen(false)}>Cancel</Button>
        <Button variant="primary" size="md" disabled={s.quoteTo.length === 0 || service?.quote === 'requested'} onClick={() => prDraft.sendQuotes()}><Send size={14} aria-hidden />Send to {s.quoteTo.length}</Button>
      </footer>
    </div>
  )
}

/* ── A purchase order, on its invoice check ── */

export function PurchaseOrderView({ id }: { id: string }) {
  const { rows } = useProcurement()
  const po = rows.find((r) => r.id === id)
  const c = INVOICE_CHECK
  const approved = po?.status === 'Approved'
  return (
    <Overlay label={`Purchase order ${id}`}>
      <OverlayHeader crumb={`Procurement / Purchase orders / ${id}`} title={`${po?.title ?? id} · ${c.provider}`}>
        {po && <StatusPill status={po.status} />}
      </OverlayHeader>
      <div className="@container min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 gap-[var(--space-lg)] px-[var(--space-lg)] py-[var(--space-lg)] @4xl:grid-cols-[1fr_280px]">
          <div className="flex min-w-0 flex-col gap-[var(--space-lg)]">
            <div className="rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-[var(--surface-primary)] p-[var(--space-lg)]">
              <div className="mb-[var(--space-sm)] flex items-center gap-[var(--space-sm)]">
                <span className="inline-flex items-center gap-1.5 text-[length:var(--font-size-md)] font-semibold text-[var(--color-neutral-12)]"><Sparkles size={15} aria-hidden style={{ color: LUMEN }} />Lumen checked invoice {c.invoice}</span>
                <span className="rounded-full bg-[#fff4d6] px-2 py-px text-[12px] font-medium" style={{ color: WARN }}>1 difference</span>
              </div>
              <p className="m-0 mb-[var(--space-md)] text-[length:var(--font-size-base)] text-[var(--color-neutral-11)]">Atlas billed 4 h of labor. The accepted quote was 3 h, and work order {c.workOrder} logs 3 h 40 min. Everything else matches the quote and the PO.</p>
              <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
                <thead>
                  <tr className="border-b border-[var(--border-default)] text-left text-[12px] text-[var(--color-neutral-8)]">
                    {['Line', `Quote ${c.quote}`, 'Invoice', 'Work order', 'Check'].map((h) => <th key={h} className="py-2 pr-[var(--space-sm)] font-medium">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {c.lines.map((l) => (
                    <tr key={l.line} className="border-b border-[var(--border-default)]" style={l.diff ? { background: '#fffaeb' } : undefined}>
                      <td className="py-2.5 pr-[var(--space-sm)] font-medium text-[var(--color-neutral-12)]">{l.line}</td>
                      <td className="py-2.5 pr-[var(--space-sm)]">{l.quote}</td>
                      <td className="py-2.5 pr-[var(--space-sm)]">{l.invoice}</td>
                      <td className="py-2.5 pr-[var(--space-sm)] text-[var(--color-neutral-9)]">{l.wo}</td>
                      <td className="py-2.5">{l.diff ? <span className="rounded-full bg-[#fff4d6] px-2 py-px text-[12px] font-medium" style={{ color: WARN }}>+{money(l.diff)}</span> : <span className="rounded-full bg-[#e3f6e8] px-2 py-px text-[12px] font-medium text-[#1f7a3f]">Matches</span>}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-2.5 font-semibold">Total</td>
                    <td className="py-2.5 font-semibold">{money(c.quoteTotal)}</td>
                    <td className="py-2.5 font-semibold">{money(c.invoiceTotal)}</td>
                    <td />
                    <td className="py-2.5"><span className="rounded-full bg-[#fff4d6] px-2 py-px text-[12px] font-medium" style={{ color: WARN }}>+{money(c.invoiceTotal - c.quoteTotal)}</span></td>
                  </tr>
                </tbody>
              </table>
              {approved ? (
                <p className="m-0 mt-[var(--space-md)] inline-flex items-center gap-1.5 text-[length:var(--font-size-base)] font-medium text-[#1f7a3f]"><CheckCircle2 size={15} aria-hidden />{po?.note}</p>
              ) : (
                <>
                  <div className="mt-[var(--space-md)] flex flex-wrap gap-[var(--space-sm)]">
                    <Button variant="primary" size="md" onClick={() => void approveQuotedAmount()}>Approve {money(c.quoteTotal)} and ask about labor</Button>
                    <Button variant="secondary" size="md">Approve {money(c.invoiceTotal)}</Button>
                    <Button variant="secondary" size="md">Dispute</Button>
                  </div>
                  <p className="m-0 mt-[var(--space-sm)] text-[12px] text-[var(--color-neutral-8)]">Asking about labor has Lumen draft a message to Atlas in the chat. You review it before it’s sent.</p>
                </>
              )}
            </div>
            <div className="rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-[var(--surface-primary)] p-[var(--space-lg)]">
              <h2 className="m-0 mb-[var(--space-sm)] text-[length:var(--font-size-base)] font-semibold">Linked records</h2>
              <div className="grid grid-cols-1 gap-[var(--space-md)] text-[length:var(--font-size-sm)] md:grid-cols-3">
                {[['Request', 'PR-218 · Seal kit and replacement'], ['Parts PO', 'PO-107 · McMaster-Carr · Received'], ['Work order', 'WO-4821 · Completed Dec 9']].map(([k, val]) => (
                  <div key={k}><span className="block text-[11px] uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">{k}</span><span className="text-[var(--color-accent-9)]">{val}</span></div>
                ))}
              </div>
            </div>
          </div>
          <aside className="flex flex-col gap-[var(--space-md)] text-[length:var(--font-size-sm)]">
            <div className="rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-[var(--surface-primary)] p-[var(--space-md)]">
              <span className="block text-[11px] uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">Invoice from the Provider Portal</span>
              <span className="block text-[length:var(--font-size-base)] font-semibold">{c.invoice} · {money(c.invoiceTotal)}</span>
              <span className="block text-[var(--color-neutral-9)]">Submitted by {c.provider} against {c.po}</span>
            </div>
            <div className="rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-[var(--surface-primary)] p-[var(--space-md)]">
              <span className="block text-[11px] uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">GL code</span>
              <span className="block">6120 · Equipment repairs, from parent asset Line 3</span>
              <span className="mt-2 block text-[11px] uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">Budget</span>
              <span className="block">Plant South Maintenance · {money(c.invoiceTotal - c.quoteTotal)} more than committed if approved as billed</span>
            </div>
          </aside>
        </div>
      </div>
    </Overlay>
  )
}
