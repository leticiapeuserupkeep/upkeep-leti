/** What Lumen offers on each page of the CMS: a short line and a few things to ask. Picked by the pathname prefix; the first match wins. */
export interface LumenPageContext { page: string; blurb: string; asks: string[]; /** What Lumen would change or improve on this page; offered every time the user arrives at it. */ ideas: string[] }

const CONTEXTS: Array<{ prefix: string } & LumenPageContext> = [
  { prefix: '/work-orders', ideas: ['Group overdue work orders by asset', 'Create a work order for the conveyor belt', 'Auto-assign unassigned work orders'], page: 'Work Orders', blurb: 'I can dig through your work orders for you.',
    asks: ['Show me my overdue work orders', 'Which assets cause the most work orders?', 'Draft a work order for a leaking pump'] },
  { prefix: '/assets', ideas: ['Add a health score to each asset', 'Flag assets without a PM schedule', 'Show downtime cost per asset'], page: 'Assets', blurb: 'I can look at how your assets are doing.',
    asks: ['Which assets fail the most?', 'Why does Conveyor #3 keep stopping?', 'Find assets without a PM schedule'] },
  { prefix: '/parts', ideas: ['Highlight parts below minimum stock', 'Suggest reorder quantities', 'Link parts to the assets that use them'], page: 'Parts', blurb: 'I can keep an eye on your inventory.',
    asks: ['Which parts are below minimum?', 'Alert me when parts delays put planned work at risk', 'Draft a reorder for low stock'] },
  { prefix: '/predictive-maintenance', ideas: ['Move overdue PMs to the top', 'Suggest PM intervals from failure history', 'Merge duplicate PM schedules'], page: 'Preventive Maintenance', blurb: 'I can help you stay ahead of failures.',
    asks: ['Which PMs are overdue?', 'Build a PM for the chillers', 'PM schedule for Line 2'] },
  { prefix: '/scheduler', ideas: ['Rebalance overloaded technicians', 'Show conflicts for this week', 'Fill open gaps with unassigned work orders'], page: 'Scheduler', blurb: 'I can help you balance the week.',
    asks: ['Technician workload by site', 'What is at risk this week?', 'Brief me every morning on work orders'] },
  { prefix: '/edge', ideas: ['Add alert thresholds to sensors that have none', 'Group sensors by asset', 'Show sensors that went quiet'], page: 'Edge', blurb: 'I can watch your sensors for you.',
    asks: ['Watch for equipment failures and prepare the next steps', 'Which sensors look abnormal?'] },
  { prefix: '/fleet', ideas: ['Sort vehicles by next service due', 'Add a fuel cost trend', 'Flag vehicles with overdue inspections'], page: 'Fleet', blurb: 'I can help with your vehicles.',
    asks: ['Which vehicles are due for service?', 'Track overdue inspections and draft follow-ups'] },
  { prefix: '/procurement', ideas: ['Show POs waiting for my approval', 'Check this month’s invoices against their quotes'], page: 'Procurement', blurb: 'I can draft requests, get quotes and check invoices.',
    asks: ['Show POs waiting for my approval', 'We need 2 seal kits for the Line 3 compressor by Friday'] },
  { prefix: '/studio', ideas: ['Start from a template instead of a blank app', 'Add a chart to the app', 'Simplify the app’s first screen'], page: 'Studio', blurb: 'I can help you build.', asks: ['Show me all cards', 'Build an app for downtime'] },
]

const FALLBACK: LumenPageContext = {
  page: 'UpKeep', blurb: 'Here to help you get things done.',
  asks: ['Brief me every morning on work orders, approvals, and meetings', 'Show me my open work orders', 'Track overdue inspections and draft follow-ups'],
  ideas: ['Show me what could be improved here', 'Summarize this page for me'],
}

export function lumenContextFor(pathname: string): LumenPageContext {
  return CONTEXTS.find((c) => pathname.startsWith(c.prefix)) ?? FALLBACK
}

/** Ideas for the Apps catalog and for a single app (Ranger pages: the pathname alone doesn't say which). */
export const APPS_CATALOG_IDEAS = ['Suggest apps my team is missing', 'Group these apps by team', 'Archive apps nobody has opened']
export const appIdeas = (name: string) => [`Add a chart to ${name}`, `Make ${name} easier to scan`, `Add a filter for site to ${name}`]
