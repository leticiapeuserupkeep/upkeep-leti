'use client'

import Link from 'next/link'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { LayoutGrid, Settings, type LucideIcon } from 'lucide-react'
import { Avatar } from 'design-system/components/atoms'
import { Tooltip } from '@/app/components/ui'
import { siteObjects } from '@/app/lib/mock-data'

/** Fill for each site's tile, in order (the Figma "navigation-side" palette). */
const SITE_COLORS = ['#47a678', '#983edd', '#3e63dd', '#e5484d', '#f76b15']

export interface RailMenuItem { label: string; icon: LucideIcon; href?: string; onClick?: () => void }

interface SiteRailProps {
  /** The selected site's name ('All Sites' when none). */
  site: string
  onSiteChange: (site: string) => void
  /** Help, Contact, Billing, Settings: they sit behind the profile picture. */
  menu: RailMenuItem[]
}

/**
 * The multisite rail (Figma "navigation-side"): a light-gray 64px column (a step darker than the sidebar) at the far left with one tile per site, an add button, and the
 * apps switcher and the profile at the bottom. Picking the selected site again goes back to all sites.
 */
export function SiteRail({ site, onSiteChange, menu }: SiteRailProps) {
  return (
    <nav
      aria-label="Sites"
      className="sticky top-0 flex h-screen w-16 shrink-0 flex-col bg-[var(--color-surface-neutral-contrast-medium)]"
    >
      <div className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto px-[var(--space-xs)] py-[var(--space-md)]">
        {siteObjects.map((s, index) => {
          const selected = site === s.name
          return (
            <Tooltip key={s.id} content={s.name} side="right" sideOffset={8}>
              <button
                type="button"
                aria-label={s.name}
                aria-pressed={selected}
                onClick={() => onSiteChange(selected ? 'All Sites' : s.name)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border-0 text-[length:var(--text-font-size-xs,16px)] font-semibold text-[var(--color-text-keep-white)] outline-offset-2 transition-[box-shadow] duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-[var(--color-surface-neutral-contrast-dark)]"
                style={{ backgroundColor: SITE_COLORS[index % SITE_COLORS.length], boxShadow: selected ? '0 0 0 2px var(--color-surface-neutral-contrast-medium), 0 0 0 4px var(--color-surface-neutral-contrast-dark)' : undefined }}
              >
                {s.name.charAt(0)}
              </button>
            </Tooltip>
          )
        })}
        <Tooltip content="Manage sites" side="right" sideOffset={8}>
          <button
            type="button"
            aria-label="Manage sites"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-solid border-[var(--color-border-neutral-hover)] bg-transparent text-[var(--color-icon-muted)] transition-colors duration-[var(--duration-fast)] hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[var(--color-surface-neutral-contrast-dark)]"
          >
            <Settings size={16} aria-hidden />
          </button>
        </Tooltip>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-[var(--space-sm,12px)] border-t border-solid border-[var(--color-border-neutral-hover)] px-[var(--space-2xl,16px)] py-[var(--space-md)]">
        <Tooltip content="Apps" side="right" sideOffset={8}>
          <button
            type="button"
            aria-label="Apps"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border-0 bg-white text-[var(--color-neutral-11)] transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-surface-neutral-contrast-dark)]"
          >
            <LayoutGrid size={16} aria-hidden />
          </button>
        </Tooltip>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" aria-label="Profile and help" className="cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-surface-neutral-contrast-dark)]">
              <Avatar size="md" name="Leti" userId="me" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content side="right" align="end" sideOffset={8} className="z-[60] min-w-[180px] rounded-[var(--radius-xs)] border border-[var(--color-border-neutral-hover)] bg-[var(--color-surface-panel)] p-1">
              {menu.map(({ label, icon: Icon, href, onClick }) => {
                const cls = 'flex cursor-pointer items-center gap-2 rounded-[var(--radius-2xs)] px-2 py-1.5 text-[length:var(--font-size-base)] text-[var(--color-text-default)] outline-none data-[highlighted]:bg-[var(--color-surface-neutral-soft-rest)]'
                return href ? (
                  <DropdownMenu.Item key={label} asChild><Link href={href} className={cls}><Icon size={16} aria-hidden />{label}</Link></DropdownMenu.Item>
                ) : (
                  <DropdownMenu.Item key={label} onSelect={onClick} className={cls}><Icon size={16} aria-hidden />{label}</DropdownMenu.Item>
                )
              })}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </nav>
  )
}
