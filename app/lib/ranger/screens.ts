/** Ranger's screens: static pages in /public/ultranova, shown inside UpKeep's layout at /ranger/<screen>. */
export const RANGER_SCREENS = {
  welcome: { label: 'Get started', src: '/ultranova/onboarding.html' },
  chat: { label: 'Chat', src: '/ultranova/home.html' },
  mobile: { label: 'Mobile', src: '/ultranova/mobile.html' },
  'design-system': { label: 'Design System', src: '/ultranova/design-system.html' },
} as const

export type RangerScreen = keyof typeof RANGER_SCREENS

export function rangerScreenFromPath(pathname: string): RangerScreen | null {
  const match = /^\/ranger\/([^/]+)/.exec(pathname)
  return match && match[1] in RANGER_SCREENS ? (match[1] as RangerScreen) : null
}
