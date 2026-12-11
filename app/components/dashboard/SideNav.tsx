'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import * as ScrollArea from '@radix-ui/react-scroll-area'
import { Tooltip, TooltipProvider } from '@/app/components/ui'
import { SiteRail } from '@/app/components/dashboard/SiteRail'
import { MobileAppModal } from '@/app/components/onboarding/nova/MobileAppCard'
import * as Collapsible from '@radix-ui/react-collapsible'
import {
  MessageCircle, Workflow, AppWindow,
  Clipboard, Warehouse, CalendarClock, Inbox,
  Box, MapPin, Users, ListChecks, Files, FileDown,
  BarChart3, Gauge,
  Car, ClipboardCheck, FileClock, AlertTriangle,
  Package, ScrollText, Building2,
  Palette, Compass,
  Bell, ChevronUp, Smartphone, CircleHelp, MessagesSquare, CreditCard, Settings, Sparkles,
} from 'lucide-react'
import { planById, type PlanId } from '@/app/lib/billing/plans'
import { lumen } from '@/app/lib/lumen/conversation'
import { AskLumenButton, RangerNav } from './RangerNav'
import { openPlans } from '@/app/lib/billing/trial-usage'
import type { LucideIcon } from 'lucide-react'

interface NavItem {
  label: string
  icon: LucideIcon
  href?: string
  dot?: boolean
  /** Paid feature, open during the trial — shown with a PRO badge. */
  plan?: PlanId
  onClick?: () => void
  /** Static page outside the Next.js app: opened in a new tab with a plain anchor. */
  external?: boolean
}

interface SideNavProps {
  collapsed: boolean
  site: string
  onSiteChange: (site: string) => void
}

interface NavSection {
  title: string
  defaultClosed?: boolean
  /** Kept in the list but not rendered. */
  hidden?: boolean
  /** The whole section is part of a paid plan. */
  plan?: PlanId
  items: NavItem[]
}

const DS_HUB_HREF = '/ds-hub/index.html'

const sections: NavSection[] = [
  {
    title: 'NOVA',
    hidden: true, // hidden for now: remove to show it again
    items: [
      { label: 'Chat', icon: MessageCircle, href: '/agents' },
      { label: 'Scheduled Tasks', icon: Workflow, href: '/workflows' },
      { label: 'Custom Apps', icon: AppWindow, href: '/studio/browse' },
    ],
  },
  {
    title: 'CORE',
    items: [
      { label: 'Work Orders', icon: Clipboard, href: '/work-orders' },
      { label: 'Preventive Maintenance', icon: Warehouse, href: '/predictive-maintenance', plan: 'premium' },
      { label: 'Scheduler', icon: CalendarClock, href: '/scheduler' },
      { label: 'Requests', icon: Inbox, plan: 'professional' },
    ],
  },
  {
    title: 'RESOURCES',
    items: [
      { label: 'Assets', icon: Box, href: '/assets' },
      { label: 'Locations', icon: MapPin, href: '/locations' },
      { label: 'People & Teams', icon: Users },
      { label: 'Checklists', icon: ListChecks, plan: 'premium' },
      { label: 'Files', icon: Files, href: '/exports' },
      { label: 'Import & Export', icon: FileDown },
    ],
  },
  {
    title: 'DATA & ANALYTICS',
    plan: 'premium',
    defaultClosed: true,
    items: [
      { label: 'Analytics', icon: BarChart3 },
      { label: 'Meters', icon: Gauge },
    ],
  },
  {
    title: 'FLEET MAINTENANCE',
    plan: 'professional',
    defaultClosed: true,
    items: [
      { label: 'Vehicles', icon: Car, href: '/fleet/vehicles' },
      { label: 'Inspections', icon: ClipboardCheck },
      { label: 'Inspection History', icon: FileClock },
      { label: 'Recalls', icon: AlertTriangle },
    ],
  },
  {
    title: 'PROCUREMENT',
    plan: 'premium',
    defaultClosed: true,
    items: [
      { label: 'Parts & Inventory', icon: Package, href: '/parts' },
      { label: 'Purchase Orders', icon: ScrollText, href: '/procurement' },
      { label: 'Vendors & Customers', icon: Building2 },
    ],
  },
  {
    // Internal tool: the DS Migration Hub, built from /ds-migration-hub into /public/ds-hub by `npm run dev` and `npm run build`.
    title: 'DESIGN SYSTEM',
    items: [
      { label: 'Migration Hub', icon: Palette, href: DS_HUB_HREF, external: true },
    ],
  },
  {
    // Quiet way back into the first-run experiences: last in the menu and folded by default.
    title: 'ONBOARDING',
    defaultClosed: true,
    items: [
      { label: 'UpKeep onboarding', icon: Sparkles, href: '/onboarding-v2' },
      { label: 'Ranger welcome', icon: Compass, href: '/ranger/welcome' },
    ],
  },
]

/** The floating "Get the UpKeep App" banner is hidden for now; flip to bring it back. */
const SHOW_MOBILE_APP_PROMO = false

const footerIcons: NavItem[] = [
  { label: 'Help Center', icon: CircleHelp },
  { label: 'Contact', icon: MessagesSquare },
  { label: 'Billing', icon: CreditCard, onClick: openPlans },
  { label: 'Settings', icon: Settings },
]

/** TESTING: the UpKeep logo resets Lumen to the first visit and opens the original full-size Chat with its welcome and first quick prompts. */
function startOver() {
  lumen.resetAll()
}

function isActive(pathname: string, href?: string, label?: string): boolean {
  if (!href) return false
  if (href === '/dashboard') return pathname === '/dashboard' || pathname === '/'
  return pathname === href || pathname.startsWith(href + '/')
}

function CollapsedIcon({ item, active, label }: { item: NavItem; active: boolean; label: string }) {
  const Icon = item.icon
  const inner = (
    <Tooltip content={label} side="right" sideOffset={8}>
      <span
        className={`relative flex items-center justify-center w-9 h-9 rounded-[var(--radius-xs)] cursor-pointer transition-all duration-[var(--duration-normal)] ease-[var(--ease-default)] ${
          active
            ? 'bg-[var(--color-neutral-5)] text-[var(--color-neutral-12)]'
            : 'text-[var(--color-neutral-8)] hover:bg-[var(--color-neutral-4)] hover:text-[var(--color-neutral-12)]'
        }`}
        aria-label={label}
      >
        <Icon size={18} />
      </span>
    </Tooltip>
  )

  if (item.href && item.external) {
    return <a href={item.href} target="_blank" rel="noopener">{inner}</a>
  }
  if (item.href) {
    return <Link href={item.href}>{inner}</Link>
  }
  return inner
}

/** The PRO tags are hidden for now. Flip to bring them back. */
const SHOW_PRO_BADGES = false

/** Marks paid features that are open during the trial; the tooltip says which
 * plan keeps them. */
function ProBadge({ plan }: { plan: PlanId }) {
  return (
    <span title={`Free during your trial — included in ${planById(plan).name}`} className="inline-flex h-[18px] shrink-0 items-center rounded-full bg-[var(--color-purple-light)] px-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[var(--color-purple)]">
      Pro
    </span>
  )
}

function NavRow({ item, active, collapsed }: { item: NavItem; active: boolean; collapsed: boolean }) {
  if (collapsed) return <CollapsedIcon item={item} active={active} label={item.label} />
  const classes = `flex items-center gap-2 w-full px-2 h-8 rounded-[var(--radius-2xs)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-default)] cursor-pointer ${
    active
      ? 'bg-[var(--color-neutral-5)] font-semibold text-[var(--color-neutral-12)]'
      : 'font-medium text-[var(--color-neutral-12)] hover:bg-[var(--color-neutral-4)]'
  }`
  const inner = (
    <>
      <item.icon size={16} className="shrink-0" />
      <span className="flex-1 text-left text-[length:var(--font-size-base)] leading-5 truncate">{item.label}</span>
      {SHOW_PRO_BADGES && item.plan && <ProBadge plan={item.plan} />}
      {item.dot && <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent-9)] shrink-0" />}
    </>
  )
  if (item.href && item.external) {
    return <a href={item.href} target="_blank" rel="noopener" className={classes}>{inner}</a>
  }
  return item.href
    ? <Link href={item.href} className={classes}>{inner}</Link>
    : <button type="button" className={classes}>{inner}</button>
}

/** One legacy menu section: a folding header (CORE, RESOURCES…) and its items. */
function SectionBlock({ section, pathname, staggerIndex, defaultOpen }: { section: NavSection; pathname: string; staggerIndex?: number; defaultOpen?: boolean }) {
  return (
    <Collapsible.Root
      defaultOpen={defaultOpen ?? !section.defaultClosed}
      className="w-full"
      data-stagger={staggerIndex !== undefined ? true : undefined}
      style={staggerIndex !== undefined ? ({ '--i': staggerIndex } as React.CSSProperties) : undefined}
    >
      <Collapsible.Trigger suppressHydrationWarning className="group flex h-7 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-2xs)] px-2 pb-1 pt-2">
        <span className="flex flex-1 items-center gap-1.5 text-left text-[length:var(--font-size-sm)] font-medium uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">
          {section.title}
        </span>
        {/* Right-aligned, next to the chevron — same column as item badges. */}
        {SHOW_PRO_BADGES && section.plan && <ProBadge plan={section.plan} />}
        <ChevronUp
          size={14}
          className="text-[var(--color-neutral-8)] transition-transform duration-[var(--duration-slow)] ease-[var(--ease-default)] group-data-[state=closed]:rotate-180"
        />
      </Collapsible.Trigger>
      <Collapsible.Content suppressHydrationWarning className="nav-collapsible-content overflow-hidden">
        {section.items.map(item => (
          <NavRow key={item.label} item={item} active={isActive(pathname, item.href, item.label)} collapsed={false} />
        ))}
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

/**
 * The legacy CMS menu, laid out like Ranger's sections and set apart from them by a divider: CORE open,
 * every other section closed.
 */
function LegacyMenu({ pathname }: { pathname: string }) {
  const sectionsShown = sections.filter((section) => !section.hidden)
  return (
    <div className="mt-3 flex flex-col gap-7">
      {sectionsShown.map((section, index) => (
        <SectionBlock key={section.title} section={section} pathname={pathname} defaultOpen={index === 0} />
      ))}
    </div>
  )
}

export function SideNav({ collapsed, site, onSiteChange }: SideNavProps) {
  const pathname = usePathname()
  const [appOpen, setAppOpen] = useState(false)

  return (
    <TooltipProvider delayDuration={300}>
      <SiteRail site={site} onSiteChange={onSiteChange} menu={footerIcons} />
      <aside
        className={`flex flex-col min-h-screen h-screen sticky top-0 bg-[var(--color-background-medium)] transition-[width] duration-[var(--duration-slow)] ease-[var(--ease-default)] shrink-0 border-r border-[var(--color-border-neutral-base)] ${
          collapsed ? 'w-16' : 'w-[280px] px-3 pb-3'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center h-[60px] shrink-0 ${
            collapsed ? 'justify-center px-0' : 'justify-between px-[var(--space-md)]'
          }`}
        >
          {!collapsed && (
            <Link href="/chat" onClick={startOver} aria-label="UpKeep home" data-stagger style={{ '--i': 0 } as React.CSSProperties}>
              <Image src="/images/logo-upkeep.svg" alt="UpKeep" width={96} height={24} priority />
            </Link>
          )}
          {collapsed && (
            <Link href="/chat" onClick={startOver} aria-label="UpKeep home" className="flex items-center justify-center w-8 h-8 rounded-[var(--radius-xs)] bg-[var(--color-accent-9)]">
              <span className="text-white text-[length:var(--font-size-sm)] font-bold">U</span>
            </Link>
          )}
          {!collapsed && (
            <div className="flex items-center gap-1.5">
              <button
                className="relative flex items-center justify-center w-8 h-8 rounded-[var(--radius-xs)] hover:bg-[var(--color-neutral-4)] cursor-pointer transition-colors duration-[var(--duration-fast)]"
                aria-label="Notifications"
              >
                <Bell size={16} className="text-[var(--color-neutral-9)]" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--color-accent-9)]" />
              </button>
            </div>
          )}
        </div>

        <AskLumenButton collapsed={collapsed} />

        {/* Scrollable nav */}
        <ScrollArea.Root className="flex-1 overflow-hidden">
          <ScrollArea.Viewport className="h-full w-full">
            <nav className={`flex flex-col gap-3 py-3 ${collapsed ? 'items-center' : 'items-stretch'}`}>
              {/* Ranger first: its Chat, Apps and Tasks, opened inside this layout */}
              <RangerNav collapsed={collapsed} staggerIndex={2} />
              {!collapsed && <LegacyMenu pathname={pathname} />}
              {collapsed && sections.filter((section) => !section.hidden).map((section) => (
                <div key={section.title} className="flex flex-col items-center gap-1">
                  {section.items.slice(0, 1).map(item => (
                    <NavRow key={item.label} item={item} active={isActive(pathname, item.href, item.label)} collapsed />
                  ))}
                </div>
              ))}
            </nav>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar
            orientation="vertical"
            className="flex w-1 touch-none select-none p-0.5"
          >
            <ScrollArea.Thumb className="relative flex-1 rounded-full bg-[var(--color-neutral-5)]" />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>


        {/* Nova on the phone, always there: floating over the bottom of the
            nav, just above the footer. */}
        {SHOW_MOBILE_APP_PROMO && (
        <div className="relative h-0">
          <div className={`absolute bottom-full z-10 mb-[var(--space-sm)] ${collapsed ? 'left-1/2 -translate-x-1/2' : 'inset-x-[var(--space-sm)]'}`}>
            <button
              type="button"
              onClick={() => setAppOpen(true)}
              aria-label="Get the UpKeep App"
              className={`flex items-center gap-3 rounded-[var(--radius-sm)] bg-[var(--color-accent-12)] text-left text-white shadow-[var(--shadow-lg)] transition-[filter] duration-[var(--duration-fast)] hover:brightness-110 cursor-pointer nova-panel-up ${
                collapsed ? 'h-9 w-9 justify-center' : 'w-full px-3 py-2.5'
              }`}
            >
              <Smartphone size={18} className="shrink-0 text-white/80" />
              {!collapsed && (
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[length:var(--font-size-base)] font-semibold">Get the UpKeep App</span>
                  <span className="text-[length:var(--font-size-sm)] leading-4 text-white/70">Your maintenance assistant, on the go.</span>
                </span>
              )}
            </button>
          </div>
        </div>
        )}
        <MobileAppModal open={appOpen} onOpenChange={setAppOpen} />

      </aside>
    </TooltipProvider>
  )
}
