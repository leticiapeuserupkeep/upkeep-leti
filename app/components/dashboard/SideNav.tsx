'use client'

import { useId, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import * as Avatar from '@radix-ui/react-avatar'
import * as ScrollArea from '@radix-ui/react-scroll-area'
import * as Separator from '@radix-ui/react-separator'
import { Tooltip, TooltipProvider } from '@/app/components/ui'
import { ProgressRing } from '@/app/components/ui/ProgressRing'
import { useSetupState, setupProgress } from '@/app/lib/onboarding/setup-store'
import { MobileAppModal } from '@/app/components/onboarding/nova/MobileAppCard'
import * as Collapsible from '@radix-ui/react-collapsible'
import {
  MessageCircle, Workflow, AppWindow,
  Clipboard, Warehouse, CalendarClock, Inbox,
  Box, MapPin, Users, ListChecks, Files, FileDown,
  BarChart3, Gauge,
  Car, ClipboardCheck, FileClock, AlertTriangle,
  Package, ScrollText, Building2,
  Palette,
  ChevronDown,
  Bell, Check, ChevronUp, Smartphone, LayoutGrid, CircleHelp, MessagesSquare, CreditCard, Settings, Sparkles,
} from 'lucide-react'
import { planById, type PlanId } from '@/app/lib/billing/plans'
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
      { label: 'Purchase Orders', icon: ScrollText },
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
    // Prototype entry to the first-run experience. Hidden for now: remove `hidden` to show it again.
    title: 'ONBOARDING',
    hidden: true,
    items: [
      { label: 'Onboarding', icon: Sparkles, href: '/onboarding-v2' },
    ],
  },
]

/** Ultranova entry: a small card (name + star) that expands to a short pitch and a "Start now!" CTA (Ultranova's primary button) into the onboarding (static page in /public, so a plain anchor). */
const ULTRANOVA_HREF = '/ultranova/onboarding.html'

/** Ranger's gear mark (same glyph as the logo in /public/ultranova/assets/logo-mark.svg). */
const RANGER_GEAR = 'M15.9717 0C16.2598 0 16.5029 0.214738 16.5371 0.5L16.8877 3.30371C18.0401 3.57757 19.1358 4.03155 20.1484 4.65625L22.3818 2.91895C22.61 2.74208 22.9322 2.76231 23.1348 2.96484L25.5566 5.38672C25.7589 5.58927 25.7793 5.91438 25.6025 6.13965L23.8652 8.37305C24.4899 9.38568 24.9401 10.4814 25.2168 11.6338L28.0215 11.9844C28.3065 12.0187 28.5203 12.2638 28.5205 12.5488V15.9727C28.5203 16.2606 28.3065 16.5028 28.0215 16.5371L25.2168 16.8877C24.9401 18.0401 24.4871 19.1358 23.8652 20.1484L25.6025 22.3818C25.7793 22.61 25.7589 22.9322 25.5566 23.1348L23.1348 25.5566C22.9322 25.7592 22.6072 25.7794 22.3818 25.6025L20.1484 23.8652C19.1358 24.4899 18.0401 24.9411 16.8877 25.2178L16.5371 28.0215C16.5029 28.3067 16.2569 28.5215 15.9717 28.5215H12.5488C12.2607 28.5215 12.0176 28.3067 11.9834 28.0215L11.6328 25.2178C10.4804 24.9411 9.38471 24.4899 8.37207 23.8652L6.13867 25.6025C5.91046 25.7794 5.58828 25.7592 5.38574 25.5566L2.96387 23.1348C2.76156 22.9322 2.74118 22.6071 2.91797 22.3818L4.65527 20.1484C4.03061 19.1358 3.5804 18.0401 3.30371 16.8877L0.499023 16.5371C0.213968 16.5028 0.000171138 16.2577 0 15.9727V12.5488C0.000168101 12.2609 0.213966 12.0187 0.499023 11.9844L3.30371 11.6338C3.5804 10.4814 4.03061 9.38568 4.65527 8.37305L2.91797 6.13965C2.74118 5.91153 2.76156 5.58927 2.96387 5.38672L5.38574 2.96484C5.58828 2.76231 5.91331 2.73923 6.13867 2.91895L8.37207 4.65625C9.38471 4.03155 10.4804 3.58042 11.6328 3.30371L11.9834 0.5C12.0205 0.214738 12.2636 0 12.5488 0H15.9717ZM14.8301 8.02441C14.6473 7.49538 13.875 7.49525 13.6924 8.02441L12.291 12.0938C12.2307 12.2684 12.0878 12.4049 11.9072 12.4619L7.61719 13.8174C7.06521 13.9917 7.06521 14.7485 7.61719 14.9229L11.8936 16.2734C12.082 16.333 12.2277 16.4795 12.2832 16.6641L13.6855 21.3262C13.8534 21.8844 14.6689 21.8843 14.8369 21.3262L16.2393 16.6641C16.2947 16.4796 16.4406 16.333 16.6289 16.2734L20.9062 14.9229C21.458 14.7484 21.458 13.9918 20.9062 13.8174L16.6152 12.4619C16.4348 12.4049 16.2927 12.2683 16.2324 12.0938L14.8301 8.02441Z'
function UltranovaMark({ size = 20 }: { size?: number }) {
  const gradId = `un-mark-${useId().replace(/:/g, '')}`   // one gradient per instance (card + collapsed rail)
  return (
    <svg width={size} height={size} viewBox="0 0 29 29" aria-hidden="true" className="shrink-0">
      <defs>
        {/* same gradient as the "Ultranova" text: black → blue-purple */}
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1a1a1a" />
          <stop offset="100%" stopColor="#710bff" />
        </linearGradient>
      </defs>
      <path fillRule="evenodd" d={RANGER_GEAR} fill={`url(#${gradId})`} />
    </svg>
  )
}

/** Leaving the CMS: the screen softly fades to Ultranova's light page (#f7f7f5) before the page changes, so the welcome follows without a cut. */
function enterUltranova(e: MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  const href = e.currentTarget.href
  const veil = document.createElement('div')
  veil.setAttribute('aria-hidden', 'true')
  veil.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#f7f7f5;opacity:0;pointer-events:all;transition:opacity 600ms cubic-bezier(0.22,1,0.36,1)'
  document.body.appendChild(veil)
  requestAnimationFrame(() => { veil.style.opacity = '1' })
  window.setTimeout(() => { window.location.href = href }, 620)
}

function UltranovaCard() {
  const [open, setOpen] = useState(false)
  return (
    <div data-open={open} className="ultranova-wrap relative w-full rounded-[var(--radius-lg)]">
    <div className="relative w-full rounded-[var(--radius-lg)] border-2 border-transparent bg-[var(--surface-primary)] text-[var(--color-neutral-12)] font-[family-name:var(--font-outfit)] font-normal">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="ultranova-card-body"
        className="group flex items-center justify-between w-full h-12 px-4 rounded-[var(--radius-lg)] cursor-pointer hover:bg-[var(--color-neutral-2)] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        <span className="text-[length:16px] font-semibold leading-4 bg-[linear-gradient(90deg,#1a1a1a_0%,#710bff_100%)] bg-clip-text text-transparent">Ranger</span>
        {/* the star gives way to a down arrow on hover (and while open) */}
        <span className="relative flex items-center justify-center w-5 h-5 shrink-0">
          <span className={`absolute transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? 'opacity-0 scale-50 rotate-90' : 'group-hover:opacity-0 group-hover:scale-50 group-hover:rotate-90'}`}>
            <UltranovaMark />
          </span>
          <ChevronDown
            size={18}
            className={`absolute transition-[opacity,transform] duration-500 delay-75 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? 'opacity-100 rotate-180' : 'opacity-0 -translate-y-2 scale-75 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100'
            }`}
          />
        </span>
      </button>
      <div
        id="ultranova-card-body"
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-default)] ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden" inert={!open}>
          <div className="px-4 pb-4">
            <p className="text-[length:var(--font-size-base)] leading-5 text-[var(--color-neutral-10)]">
              Meet your AI assistant that keeps working while you’re away.
            </p>
            {/* Ultranova's primary button (un-btn--primary, md): black pill, white text; lifts on hover */}
            <a
              href={ULTRANOVA_HREF}
              onClick={enterUltranova}
              className="mt-3 flex h-10 items-center justify-center rounded-full border border-transparent bg-[#1a1a1a] px-5 font-[family-name:var(--font-outfit)] text-[length:15px] font-medium text-white transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(21,19,28,0.55)] active:scale-[0.97]"
            >
              Start now!
            </a>
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}

/** The floating "Get the UpKeep App" banner is hidden for now; flip to bring it back. */
const SHOW_MOBILE_APP_PROMO = false

const footerIcons: NavItem[] = [
  { label: 'Help Center', icon: CircleHelp },
  { label: 'Contact', icon: MessagesSquare },
  { label: 'Billing', icon: CreditCard, onClick: openPlans },
  { label: 'Settings', icon: Settings },
]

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
        className={`relative flex items-center justify-center w-9 h-9 rounded-[var(--radius-lg)] cursor-pointer transition-all duration-[var(--duration-normal)] ease-[var(--ease-default)] ${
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
  const classes = `flex items-center gap-2 w-full px-2 h-8 rounded-[var(--radius-sm)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-default)] cursor-pointer ${
    active
      ? 'bg-[var(--color-neutral-5)] font-semibold text-[var(--color-neutral-12)]'
      : 'font-medium text-[var(--color-neutral-12)] hover:bg-[var(--color-neutral-4)]'
  }`
  const inner = (
    <>
      <item.icon size={16} className="shrink-0" />
      <span className="flex-1 text-left text-[length:var(--font-size-base)] leading-5 truncate">{item.label}</span>
      {item.plan && <ProBadge plan={item.plan} />}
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

export function SideNav({ collapsed }: SideNavProps) {
  const pathname = usePathname()
  const setup = useSetupState()
  const setupPercent = setupProgress(setup)
  /** Blue while the setup screen is open; light gray anywhere else. */
  const setupPath = setup.welcomeHref.split('?')[0]
  const setupActive = pathname === setupPath || pathname.startsWith(setupPath + '/')
  /** At 100% the banner stays, plain, with a check instead of the ring. */
  const setupDone = setupPercent >= 100
  const [appOpen, setAppOpen] = useState(false)

  return (
    <TooltipProvider delayDuration={300}>
      <aside
        className={`flex flex-col min-h-screen h-screen sticky top-0 border-r border-[var(--border-default)] bg-[var(--surface-sidebar)] transition-[width] duration-[var(--duration-slow)] ease-[var(--ease-default)] shrink-0 ${
          collapsed ? 'w-16' : 'w-[280px]'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center h-[60px] shrink-0 border-b border-[var(--border-default)] ${
            collapsed ? 'justify-center px-0' : 'justify-between px-[var(--space-md)]'
          }`}
        >
          {!collapsed && (
            <Link href="/dashboard" data-stagger style={{ '--i': 0 } as React.CSSProperties}>
              <Image src="/images/logo-upkeep.svg" alt="UpKeep" width={96} height={24} priority />
            </Link>
          )}
          {collapsed && (
            <Link href="/dashboard" className="flex items-center justify-center w-8 h-8 rounded-[var(--radius-lg)] bg-[var(--color-accent-9)]">
              <span className="text-white text-[length:var(--font-size-sm)] font-bold">U</span>
            </Link>
          )}
          {!collapsed && (
            <div className="flex items-center gap-1.5">
              <button
                className="relative flex items-center justify-center w-8 h-8 rounded-[var(--radius-lg)] hover:bg-[var(--color-neutral-4)] cursor-pointer transition-colors duration-[var(--duration-fast)]"
                aria-label="Notifications"
              >
                <Bell size={16} className="text-[var(--color-neutral-9)]" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--color-accent-9)]" />
              </button>
              <Avatar.Root className="w-7 h-7 rounded-full overflow-hidden shrink-0">
                <Avatar.Fallback className="flex items-center justify-center w-full h-full bg-[var(--color-purple-light)] text-[var(--color-purple)] text-[length:var(--font-size-xs)] font-semibold">
                  AM
                </Avatar.Fallback>
              </Avatar.Root>
            </div>
          )}
        </div>

        {/* Leads back into Nova's welcome until the user dismisses it; once setup
            is done it stays, plain, with a check. Blue while the setup screen is open, white elsewhere. */}
        {!setup.setupDismissed && (
        <div
          data-stagger
          style={{ '--i': 1 } as React.CSSProperties}
          className={`shrink-0 pt-[var(--space-sm)] ${collapsed ? 'flex justify-center' : 'px-[var(--space-xs)]'}`}
        >
          <Link
            href={setup.welcomeHref}
            aria-label={`Setup your account, ${setupPercent}% done`}
            className={`flex items-center rounded-[var(--radius-lg)] border transition-[background-color,border-color,box-shadow,translate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-px active:translate-y-0 ${
              // Done: no fill or border, just the label and the full ring.
              setupDone
                ? 'border-transparent bg-transparent text-[var(--color-neutral-12)] hover:bg-[var(--color-neutral-3)]'
                : setupActive
                ? 'border-[var(--color-accent-9)] bg-[var(--color-accent-9)] text-white shadow-[var(--shadow-sm)] hover:border-[var(--color-accent-10)] hover:bg-[var(--color-accent-10)] hover:shadow-[var(--shadow-md)]'
                : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--color-neutral-12)] hover:border-[var(--color-accent-7)] hover:shadow-[var(--shadow-sm)]'
            } ${collapsed ? 'h-9 w-9 justify-center' : 'h-11 justify-between px-3'}`}
          >
            {!collapsed && <span className="text-[length:var(--font-size-base)] font-medium">Setup your account</span>}
            {setupDone ? (
              <span className={`flex shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-9)] text-white nova-enter ${collapsed ? 'h-[22px] w-[22px]' : 'h-6 w-6'}`}>
                <Check size={14} strokeWidth={3} />
              </span>
            ) : (
              <ProgressRing value={setupPercent} size={collapsed ? 22 : 24} strokeWidth={3} trackColor={setupActive ? 'rgba(255,255,255,0.3)' : 'var(--color-neutral-6)'} fillColor={setupActive ? 'white' : 'var(--color-accent-9)'} showLabel={false} />
            )}
          </Link>
        </div>
        )}

        {/* Scrollable nav */}
        <ScrollArea.Root className="flex-1 overflow-hidden">
          <ScrollArea.Viewport className="h-full w-full px-[var(--space-xs)]">
            <nav className={`flex flex-col gap-3 pt-2 ${collapsed ? 'pb-4' : 'pb-4'} ${collapsed ? 'items-center' : 'items-stretch'}`}>
              {sections.filter((section) => !section.hidden).map((section, i) =>
                collapsed ? (
                  <div key={section.title} className="flex flex-col items-center gap-1">
                    {section.items.slice(0, 1).map(item => (
                      <NavRow key={item.label} item={item} active={isActive(pathname, item.href, item.label)} collapsed />
                    ))}
                  </div>
                ) : (
                  <Collapsible.Root
                    key={section.title}
                    defaultOpen={!section.defaultClosed}
                    className="w-full"
                    data-stagger
                    style={{ '--i': 2 + i } as React.CSSProperties}
                  >
                    <Collapsible.Trigger suppressHydrationWarning className="group flex h-7 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-2 pb-1 pt-2">
                      <span className="flex flex-1 items-center gap-1.5 text-left text-[length:var(--font-size-sm)] font-medium uppercase tracking-[0.02em] text-[var(--color-neutral-8)]">
                        {section.title}
                      </span>
                      {/* Right-aligned, next to the chevron — same column as item badges. */}
                      {section.plan && <ProBadge plan={section.plan} />}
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
              )}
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
              className={`flex items-center gap-3 rounded-[var(--radius-xl)] bg-[var(--color-accent-12)] text-left text-white shadow-[var(--shadow-lg)] transition-[filter] duration-[var(--duration-fast)] hover:brightness-110 cursor-pointer nova-panel-up ${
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

        {/* Ultranova: fixed at the bottom of the sidebar, above the footer, so it never scrolls away with the menu */}
        <div className={`shrink-0 pb-[var(--space-xs)] ${collapsed ? 'flex justify-center' : 'px-[var(--space-xs)]'}`}>
          {collapsed ? (
            <Tooltip content="Ultranova" side="right" sideOffset={8}>
              <a
                href={ULTRANOVA_HREF}
                aria-label="Ultranova"
                className="flex items-center justify-center w-9 h-9 rounded-[var(--radius-lg)] bg-[var(--surface-primary)] border border-[var(--border-default)] hover:bg-[var(--color-neutral-2)] transition-colors duration-300"
              >
                <UltranovaMark size={18} />
              </a>
            </Tooltip>
          ) : (
            <UltranovaCard />
          )}
        </div>

        <Separator.Root className="h-px bg-[var(--border-default)]" />

        {/* Footer */}
        <div className={`flex h-14 shrink-0 items-center ${collapsed ? 'justify-center p-3' : 'justify-between px-3 py-3'}`}>
          <Tooltip content="Apps" side="top" sideOffset={6}>
            <button
              type="button"
              aria-label="Apps"
              className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--surface-primary)] text-[var(--color-neutral-10)] shadow-[var(--shadow-sm)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--color-neutral-12)] cursor-pointer"
            >
              <LayoutGrid size={16} />
            </button>
          </Tooltip>
          {!collapsed && (
            <div className="flex items-center gap-1">
              {footerIcons.map(({ icon: Icon, label, href, onClick }) => {
                const cls = 'flex h-8 w-8 items-center justify-center rounded-[var(--radius-lg)] text-[var(--color-neutral-8)] transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-neutral-4)] hover:text-[var(--color-neutral-11)] cursor-pointer'
                return (
                  <Tooltip key={label} content={label} side="top" sideOffset={6}>
                    {href
                      ? <Link href={href} aria-label={label} className={cls}><Icon size={16} /></Link>
                      : <button type="button" aria-label={label} onClick={onClick} className={cls}><Icon size={16} /></button>}
                  </Tooltip>
                )
              })}
            </div>
          )}
        </div>
      </aside>
    </TooltipProvider>
  )
}
