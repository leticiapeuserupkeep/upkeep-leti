'use client'

import { useState, useEffect, useCallback } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Pencil, LayoutGrid, MoreHorizontal, ChevronDown, FileDown, FileText, Upload } from 'lucide-react'
import { SideNav } from '@/app/components/dashboard/SideNav'
import { TopBar } from '@/app/components/dashboard/TopBar'
import { Button } from '@/app/components/ui/Button'
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/app/components/ui/Modal'
import { IconButton } from '@/app/components/ui/IconButton'
import { MeterConfigModal } from '@/app/components/edge/MeterConfigModal'
import { DashboardProvider } from '@/app/lib/dashboard/dashboard-context'
import { setupStore, useSetupState } from '@/app/lib/onboarding/setup-store'
import { WelcomeScreen } from '@/app/components/onboarding/nova/WelcomeScreen'
import { PlansModal } from '@/app/components/billing/PlansModal'
import { LumenDock } from '@/app/components/ranger/LumenDock'
import { lumen, useLumenConversation } from '@/app/lib/lumen/conversation'
import { LumenChatHeaderActions, RANGER_BACKDROP, TOGGLE_SIDEBAR_EVENT } from '@/app/components/ranger/LumenDrawer'
import { PlanTag } from '@/app/components/billing/PlanTag'
import { OPEN_PLANS_EVENT, openPlans } from '@/app/lib/billing/trial-usage'
import type { PlanId } from '@/app/lib/billing/plans'
import { TrialBadge } from '@/app/components/dashboard/TrialBadge'
import { RANGER_SCREENS, rangerScreenFromPath } from '@/app/lib/ranger/screens'
import { sendRangerCommand, useRangerNav } from '@/app/lib/ranger/bridge'
import { prDraft } from '@/app/lib/lumen/purchaseRequest'
import { woDraft } from '@/app/lib/lumen/workOrderDraft'

import { runtimeSensors } from '@/app/lib/edge-data'
import { sites } from '@/app/lib/mock-data'
import type { Role } from '@/app/lib/models'

function getPageTitle(pathname: string): string {
  const rangerScreen = rangerScreenFromPath(pathname)
  if (rangerScreen) return `Ranger · ${RANGER_SCREENS[rangerScreen].label}`
  if (pathname === '/chat') return 'Ask Lumen'
  if (pathname.startsWith('/work-orders')) return 'Work Orders'
  if (pathname.startsWith('/files')) return 'File Management'
  if (pathname.startsWith('/exports')) return 'File Management'
  if (pathname.startsWith('/billing')) return 'Billing & Usage'
  if (pathname.startsWith('/studio/create')) return 'New App'
  if (pathname.startsWith('/studio/agents')) return 'My Agents'
  if (pathname.startsWith('/studio/browse')) return 'Studio'
  if (pathname.startsWith('/studio')) return 'Studio'
  if (pathname.startsWith('/edge/runtime')) return 'Runtime'
  if (pathname.startsWith('/edge/sensors')) return 'Sensors'
  if (pathname.startsWith('/edge/gateways')) return 'Gateways'
  if (pathname.startsWith('/edge/alerts')) return 'Alerts'
  if (pathname.startsWith('/edge/settings')) return 'Settings'
  if (pathname.startsWith('/predictive-maintenance')) return 'Preventive Maintenance'
  if (pathname.startsWith('/scheduler')) return 'Scheduler'
  if (pathname.startsWith('/command-center')) return 'Command Center'
  if (pathname.startsWith('/supernova/staging')) return 'SuperNova Staging'
  if (pathname.startsWith('/workflows')) return 'Workflows'
  if (pathname.startsWith('/aimates')) return 'Agents'
  if (pathname.startsWith('/assets')) return 'Assets'
  if (pathname.startsWith('/parts')) return 'Inventory'
  if (pathname.startsWith('/procurement')) return 'Procurement'
  if (pathname.startsWith('/onboarding')) return 'Welcome'
  if (pathname.startsWith('/locations')) return 'Locations'
  return 'Dashboard'
}


export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  // The rail plus the sidebar's width, for anything that sits right after it (the Lumen drawer and Lumen itself).
  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-w', sidebarCollapsed ? '128px' : '344px')
  }, [sidebarCollapsed])
  const [role, setRole] = useState<Role>('supervisor')
  const [site, setSite] = useState('All Sites')
  const [timeRange, setTimeRange] = useState('Today')
  const [showAddRuntime, setShowAddRuntime] = useState(false)

  const pathname = usePathname()
  // Content coming in beside the Lumen chat: from the full-size Chat it slides in from the right (the chat shrinks meanwhile, see LumenDrawer);
  // between sections it fades. `n` alternates a/b classes so the same kind of change twice in a row restarts the animation.
  const [nav, setNav] = useState<{ path: string; prev: string | null; n: number }>({ path: pathname, prev: null, n: 0 })
  if (nav.path !== pathname) setNav({ path: pathname, prev: nav.path, n: nav.n + 1 })
  const enter = nav.prev !== null && nav.path === pathname && pathname !== '/chat'
    ? `${nav.prev === '/chat' ? 'lumen-section-slide' : 'lumen-section-fade'}-${nav.n % 2}`
    : ''
  const isSupernovaStaging = pathname.startsWith('/supernova/staging')

  const handleCollapseSidebar = useCallback(() => setSidebarCollapsed(true), [])
  const handleToggleSidebar = useCallback(() => setSidebarCollapsed((p) => !p), [])
  useEffect(() => {
    window.addEventListener(TOGGLE_SIDEBAR_EVENT, handleToggleSidebar)
    return () => window.removeEventListener(TOGGLE_SIDEBAR_EVENT, handleToggleSidebar)
  }, [handleToggleSidebar])

  useEffect(() => {
    window.addEventListener('collapse-sidebar', handleCollapseSidebar)
    window.addEventListener('toggle-sidebar', handleToggleSidebar)
    return () => {
      window.removeEventListener('collapse-sidebar', handleCollapseSidebar)
      window.removeEventListener('toggle-sidebar', handleToggleSidebar)
    }
  }, [handleCollapseSidebar, handleToggleSidebar])

  /* The nav starts open everywhere, but building a new PM wants the room —
     collapse on arrival, then leave it to the user. */
  useEffect(() => {
    if (pathname.startsWith('/predictive-maintenance/create')) setSidebarCollapsed(true)
  }, [pathname])

  const title = getPageTitle(pathname)
  const isCreateApp = pathname === '/studio/create'
  const isPMCreate = pathname.startsWith('/predictive-maintenance/create')
  const isPMList = pathname === '/predictive-maintenance'
  const isAgents = pathname.startsWith('/agents')
  const isBilling = pathname.startsWith('/billing')
  const isStudioBrowse = pathname.startsWith('/studio/browse')
  const isStudioInstalled = pathname.startsWith('/studio/installed')
  const isStudioBuilt = pathname.startsWith('/studio/built')
  const isStudioAgents = pathname === '/studio/agents'
  const isStudioSection = isStudioBrowse || isStudioInstalled || isStudioBuilt || isStudioAgents
  const isEdge = pathname.startsWith('/edge/')
  const isRuntimeList = pathname === '/edge/runtime'
  const isRuntimeDetail = /^\/edge\/runtime\/[^/]+/.test(pathname)
  const isRuntimeSection = isRuntimeList || isRuntimeDetail
  const isWorkOrders = pathname.startsWith('/work-orders')
  const isWelcome = pathname.startsWith('/onboarding')
  // Once opened, the onboarding stays mounted (hidden elsewhere) so its
  // conversation and state survive navigating around the app.
  const [welcomeOpened, setWelcomeOpened] = useState(isWelcome)
  if (isWelcome && !welcomeOpened) setWelcomeOpened(true)
  const setup = useSetupState()
  const router = useRouter()
  const lumenState = useLumenConversation()
  /** Opt out of setup for good, after confirming: the sidebar entry goes away and the user lands on their work. */
  const [hideSetupOpen, setHideSetupOpen] = useState(false)
  const dismissSetup = () => {
    setHideSetupOpen(false)
    setupStore.update({ setupDismissed: true })
    router.push('/work-orders')
  }
  const isWorkOrdersEmptyOnboarding = isWorkOrders && setup.workOrderLanding
  // Empty list: no view switcher or table toolbar, just the empty state. (The list opens with seeded work orders now, so only the
  // onboarding landing is empty; the setup counter only counts what the user made.)
  const isWorkOrdersEmpty = isWorkOrdersEmptyOnboarding
  const isFleetDetail = /^\/fleet\/vehicles\/[^/]+/.test(pathname)
  const isScheduler = pathname.startsWith('/scheduler')
  // Paid sections open during the trial: the header says which plan keeps them.
  // (Inventory marks its Parts tab instead.)
  const sectionPlan: PlanId | null = pathname.startsWith('/predictive-maintenance')
    ? 'premium'
    : pathname.startsWith('/fleet') ? 'professional' : null
  // The pricing page, as a modal — from the trial badge, Billing or a plan tag.
  const [plansOpen, setPlansOpen] = useState(false)
  useEffect(() => {
    const open = () => setPlansOpen(true)
    window.addEventListener(OPEN_PLANS_EVENT, open)
    return () => window.removeEventListener(OPEN_PLANS_EVENT, open)
  }, [])
  const isCommandCenter = pathname.startsWith('/command-center')
  const isEdgeSensors = pathname === '/edge/sensors'
  // Ranger screens fill the content area under the header (the page scrolls inside its frame).
  const isRanger = rangerScreenFromPath(pathname) !== null
  // While an app is open in Ranger, the top bar reads "Apps / <app>" ("Apps" goes back to all apps) instead of "Ranger · Chat".
  const rangerNav = useRangerNav()
  const openAppName = rangerNav.openApp && rangerNav.openApp !== 'market'
    ? [...rangerNav.favorites, ...rangerNav.recent].find((app) => app.id === rangerNav.openApp)?.name ?? null
    : null
  const rangerCrumb = isRanger && openAppName ? (
    <span className="flex items-center gap-[var(--space-sm)]">
      <button type="button" onClick={() => sendRangerCommand({ cmd: 'market' })} className="cursor-pointer border-0 bg-transparent p-0 font-medium text-[var(--color-neutral-9)] hover:text-[var(--color-neutral-12)]">Apps</button>
      <span className="text-[var(--color-neutral-7)]">/</span>
      <span>{openAppName}</span>
    </span>
  ) : isRanger && rangerNav.openApp === 'market' ? 'Apps' : undefined

  const exportSensorReadings = useCallback(() => {
    const blob = new Blob([JSON.stringify(runtimeSensors, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sensor-readings-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  function getActions() {
    if (isWelcome) return (
      <>
        {/* Same height as the trial chip next to it; DS md radius; light gray, no border. */}
        <Button
          variant="secondary"
          size="md"
          className="!h-9 !border-transparent !bg-[var(--color-neutral-3)] !px-3 hover:!bg-[var(--color-neutral-4)] active:!bg-[var(--color-neutral-5)]"
          onClick={() => setHideSetupOpen(true)}
        >
          Hide setup
        </Button>
        <TrialBadge daysLeft={5} onUpgrade={openPlans} />
      </>
    )
    // Pages that own their header buttons portal them in here.
    if (pathname.startsWith('/assets') || pathname.startsWith('/locations') || pathname.startsWith('/parts')) return <div id="page-header-actions" className="flex items-center gap-[var(--space-sm)]" />
    if (isEdgeSensors) {
      return (
        <Button variant="primary" size="sm" type="button" onClick={() => setShowAddRuntime(true)}>
          <Plus size={14} />
          Add Sensor
        </Button>
      )
    }
    if (isStudioAgents) {
      return (
        <Button variant="primary" size="md">+ New Agent</Button>
      )
    }
    if (isStudioSection) {
      return (
        <Button variant="primary" size="md" asChild>
          <Link href="/studio/create">New App</Link>
        </Button>
      )
    }
    if (isRuntimeList) {
      return undefined
    }
    if (isRuntimeDetail) {
      return (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.dispatchEvent(new CustomEvent('open-edit-runtime'))}
        >
          <Pencil size={14} />
          Edit
        </Button>
      )
    }
    if (pathname.startsWith('/files')) {
      return (
        <Button variant="primary" size="md" className="gap-1.5">
          <Upload size={14} />
          Add Files
        </Button>
      )
    }
    if (isWorkOrders) {
      // No work orders yet: the empty state portals its own Create button here.
      if (isWorkOrdersEmpty) return <div id="page-header-actions" className="flex items-center gap-[var(--space-sm)]" />
      return (
        <>
          <Button variant="primary" size="md" onClick={() => woDraft.openForm()}>
            <Plus size={14} />
            New Work Order
          </Button>
          <IconButton label="More actions" variant="secondary" size="md">
            <MoreHorizontal size={16} />
          </IconButton>
        </>
      )
    }
    if (pathname.startsWith('/procurement')) {
      return (
        <Button variant="primary" size="md" onClick={() => prDraft.newBlank()}>
          <Plus size={14} />
          New Purchase Request
        </Button>
      )
    }
    if (isPMList) {
      return (
        <Button variant="primary" size="md" asChild>
          <Link href="/predictive-maintenance/create">
            <Plus size={14} />
            New PM
          </Link>
        </Button>
      )
    }
    return undefined
  }

  if (isSupernovaStaging) {
    return (
      <>
        {children}
        <MeterConfigModal
          open={showAddRuntime}
          onOpenChange={setShowAddRuntime}
          sensorName=""
          totalRuntime={0}
        />
      </>
    )
  }

  return (
    <div className="flex min-h-screen bg-[var(--surface-canvas)]">
      <SideNav collapsed={sidebarCollapsed} site={site} onSiteChange={setSite} />
      <PlansModal open={plansOpen} onOpenChange={setPlansOpen} />
      {/* Lumen in the corner, on every page (on Ranger only while an app is open), except the onboarding and the full-screen builders */}
      {!isWelcome && !isCreateApp && <LumenDock />}
      <Modal open={hideSetupOpen} onOpenChange={setHideSetupOpen} maxWidth="420px">
        <ModalHeader title="Hide setup?" />
        <ModalBody>
          <p className="text-[length:var(--font-size-base)] leading-5 text-[var(--color-neutral-10)]">
            “Setup your account” will be removed from the sidebar and you won’t see this page again. You can still add locations, assets and work orders from their sections.
          </p>
        </ModalBody>
        <ModalFooter className="justify-end">
          <Button variant="secondary" size="md" onClick={() => setHideSetupOpen(false)}>Cancel</Button>
          <Button variant="primary" size="md" onClick={dismissSetup}>Hide setup</Button>
        </ModalFooter>
      </Modal>

      <div
        // The Lumen drawer (left, right after the sidebar) sets --lumen-drawer-w while open, so the page makes
        // room for it instead of sitting underneath.
        style={{ marginLeft: 'var(--lumen-drawer-w, 0px)', transition: 'margin-left 420ms cubic-bezier(0.32, 0.72, 0, 1)', ...(isRanger || pathname === '/chat' ? { background: RANGER_BACKDROP } : null) }}
        className={`flex flex-col flex-1 min-w-0 min-h-0 ${enter} ${
          isCommandCenter || isPMCreate || isRanger ? 'h-screen overflow-hidden' : 'min-h-screen'
        }`}
      >
        {!isCreateApp && !isAgents && !isBilling && !isFleetDetail && !isCommandCenter && !isPMCreate && (
          <TopBar
            borderless={isRanger || pathname === '/chat'}
            title={title}
            titleNode={rangerCrumb}
            role={role}
            site={site}
            timeRange={timeRange}
            onRoleChange={setRole}
            onSiteChange={setSite}
            onTimeRangeChange={setTimeRange}
            onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
            sites={sites}
            minimal={isWelcome || isRanger || pathname === '/chat' || pathname.startsWith('/locations') || pathname.startsWith('/assets') || pathname.startsWith('/parts') || pathname.startsWith('/procurement') || isEdge || isStudioSection || pathname.startsWith('/exports') || pathname.startsWith('/files') || isWorkOrders || pathname.startsWith('/scheduler') || isPMList}
            backHref={isRuntimeDetail ? '/edge/runtime' : undefined}
            onClose={lumenState.open && pathname !== '/chat' ? () => { lumen.setOrigin(null); router.push('/chat') } : undefined}
            afterTitle={isEdgeSensors ? (
              <Button
                variant="secondary"
                size="sm"
                type="button"
                className="ml-3 shrink-0"
                onClick={exportSensorReadings}
              >
                <FileDown size={14} />
                Export Readings
              </Button>
            ) : isWorkOrders && !isWorkOrdersEmpty ? (
              <button className="inline-flex items-center gap-1.5 ml-2 px-2.5 py-1 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-9)] cursor-pointer hover:bg-[var(--color-neutral-3)] transition-colors duration-[var(--duration-fast)]">
                <LayoutGrid size={14} className="text-[var(--color-neutral-7)]" />
                Table
                <ChevronDown size={12} className="text-[var(--color-neutral-7)]" />
              </button>
            ) : isScheduler ? (
              <div id="scheduler-after-title" className="flex items-center" />
            ) : (pathname.startsWith('/exports') || pathname.startsWith('/files')) ? (
              <div className="flex items-center gap-0 ml-4 self-stretch">
                {[
                  { label: 'Exports', href: '/exports', icon: FileDown },
                  { label: 'Files', href: '/files', icon: FileText },
                ].map((tab) => {
                  const isActive = pathname.startsWith(tab.href)
                  return (
                    <Link
                      key={tab.href}
                      href={tab.href}
                      className={`inline-flex items-center gap-1.5 px-3 h-full text-[length:var(--font-size-sm)] font-medium transition-colors duration-[var(--duration-fast)] border-b-2 ${
                        isActive
                          ? 'text-[var(--color-accent-9)] border-[var(--color-accent-9)]'
                          : 'text-[var(--color-neutral-8)] border-transparent hover:text-[var(--color-neutral-11)]'
                      }`}
                    >
                      {tab.label}
                    </Link>
                  )
                })}
              </div>
            ) : pathname.startsWith('/parts') || pathname.startsWith('/procurement') ? (
              <div id="page-after-title" className="flex items-center self-stretch" />
            ) : sectionPlan ? (
              <PlanTag plan={sectionPlan} />
            ) : undefined}
            actions={pathname === '/chat' ? <LumenChatHeaderActions /> : isScheduler ? (
              <div id="scheduler-header-actions" className="flex items-center gap-[var(--space-sm)]" />
            ) : getActions()}
          />
        )}
        {(isWorkOrders || isPMList || pathname.startsWith('/exports')) && <div id="table-toolbar-portal" />}

        {isRuntimeSection && <div id="runtime-sensor-bar-portal" />}
        {isRuntimeSection && <div id="runtime-kpi-portal" />}
        <div id="page-toolbar-portal" />
        {isCreateApp || isAgents ? (
          children
        ) : (
          <DashboardProvider role={role} site={site}>
            <div
              className={`flex flex-col flex-1 w-full min-h-0 ${
                isCommandCenter ? 'overflow-hidden' : ''
              } ${
                // Ranger's frame is pulled up over the top bar while an app is open (see RangerFrame), so it must not be clipped
                // here, and it sits above the bar (z-sticky).
                isRanger ? 'relative z-30' : ''
              }`}
            >
              {/* Kept mounted once opened, hidden elsewhere — the chat keeps its
                  state and scroll when the user visits other sections. */}
              {welcomeOpened && (
                <div className={isWelcome ? 'contents' : 'hidden'}>
                  <WelcomeScreen />
                </div>
              )}
              {children}
            </div>
          </DashboardProvider>
        )}
      </div>

      <MeterConfigModal
        open={showAddRuntime}
        onOpenChange={setShowAddRuntime}
        sensorName=""
        totalRuntime={0}
      />
    </div>
  )
}
