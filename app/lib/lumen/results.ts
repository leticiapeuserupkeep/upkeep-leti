import type { LumenPanel } from '@/app/lib/lumen/conversation'

/**
 * The things Lumen can hand back in the chat (placeholder content). Each one is a LumenPanel: the chat shows it as a compact card
 * and clicking the card opens it in full beside the conversation. `variant` picks how it is drawn: a list, a chart or a few numbers.
 */
export const RESULTS = {
  overdueWorkOrders: {
    kind: 'artifact', variant: 'list', tone: 'danger', filter: 'Overdue', title: 'Overdue work orders', subtitle: '4 work orders',
    items: [
      { id: 'WO-001', title: 'Replace conveyor belt', meta: 'Conveyor #3 · 2 days overdue', place: 'Conveyor #3', due: '2 days overdue', priority: 'High' },
      { id: 'WO-014', title: 'Chiller filter change', meta: 'Chiller A · 5 days overdue', place: 'Chiller A', due: '5 days overdue', priority: 'Medium' },
      { id: 'WO-022', title: 'Forklift battery check', meta: 'Forklift 2 · 1 day overdue', place: 'Forklift 2', due: '1 day overdue', priority: 'Low' },
      { id: 'WO-031', title: 'Compressor oil change', meta: 'Compressor 1 · 3 days overdue', place: 'Compressor 1', due: '3 days overdue', priority: 'Medium' },
    ],
  },
  overdueInspections: {
    kind: 'artifact', variant: 'list', tone: 'danger', filter: 'Overdue', title: 'Overdue inspections', subtitle: '4 inspections · follow-ups drafted',
    items: [
      { id: 'INS-104', title: 'Fire extinguisher walkthrough', meta: 'Building A · 6 days overdue', place: 'Building A', due: '6 days overdue', priority: 'High' },
      { id: 'INS-097', title: 'Boiler safety check', meta: 'Plant North · 4 days overdue', place: 'Plant North', due: '4 days overdue', priority: 'High' },
      { id: 'INS-112', title: 'Forklift pre-shift inspection', meta: 'Warehouse East · 2 days overdue', place: 'Warehouse East', due: '2 days overdue', priority: 'Medium' },
      { id: 'INS-120', title: 'Electrical panel inspection', meta: 'Main Campus · 1 day overdue', place: 'Main Campus', due: '1 day overdue', priority: 'Low' },
    ],
  },
  partsAtRisk: {
    kind: 'artifact', variant: 'list', tone: 'warning', filter: 'At risk', title: 'Parts at risk', subtitle: '3 delayed orders',
    items: [
      { id: 'PO-221', title: 'Conveyor belt 12 in', meta: 'Delayed 5 days · blocks 2 work orders', place: 'Warehouse East', due: 'Delayed 5 days', priority: 'High' },
      { id: 'PO-224', title: 'Hydraulic hose kit', meta: 'Delayed 3 days · blocks 1 work order', place: 'Main Campus', due: 'Delayed 3 days', priority: 'Medium' },
      { id: 'PO-230', title: 'HVAC filter 20x25', meta: 'Delayed 2 days · low stock', place: 'Plant South', due: 'Delayed 2 days', priority: 'Low' },
    ],
  },
  downtimeTrend: {
    kind: 'artifact', variant: 'chart', tone: 'warning', title: 'Downtime this week', subtitle: '6.5 h across 3 assets',
    items: [
      { title: 'Mon', meta: '0.5' }, { title: 'Tue', meta: '1.5' }, { title: 'Wed', meta: '0.8' }, { title: 'Thu', meta: '2.2' }, { title: 'Fri', meta: '1.5' },
    ],
  },
  morningBrief: {
    kind: 'artifact', variant: 'stats', tone: 'brand', title: 'Morning brief', subtitle: 'Work orders, approvals, meetings',
    items: [
      { title: 'Open work orders', meta: '12' }, { title: 'Waiting approval', meta: '3' }, { title: 'Meetings today', meta: '2' },
    ],
  },
  downtimeApp: { kind: 'app', tone: 'brand', title: 'Downtime Log', subtitle: 'App' },
  conveyorWorkOrder: { kind: 'work-order', tone: 'brand', title: 'WO #009 · Replace conveyor belt', subtitle: 'Work order · Conveyor #3' },
} satisfies Record<string, LumenPanel>

/** What a user message makes Lumen hand back, if anything. */
export function resultFor(text: string): LumenPanel | undefined {
  if (text === 'Show me the result') return RESULTS.overdueWorkOrders
  if (text === 'Open it as an app') return RESULTS.downtimeApp
  if (/^create (a )?work order/i.test(text)) return RESULTS.conveyorWorkOrder
  if (/downtime|trend|chart/i.test(text)) return RESULTS.downtimeTrend
  if (/parts/i.test(text)) return RESULTS.partsAtRisk
  if (/inspection/i.test(text)) return RESULTS.overdueInspections
  if (/brief/i.test(text)) return RESULTS.morningBrief
  return undefined
}
