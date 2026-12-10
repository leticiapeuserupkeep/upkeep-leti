import { notFound } from 'next/navigation'
import { RangerFrame } from '@/app/components/ranger/RangerFrame'
import { RANGER_SCREENS, type RangerScreen } from '@/app/lib/ranger/screens'

/** A Ranger screen inside UpKeep's layout: UpKeep's sidebar and header stay around it. */
export default async function RangerScreenPage({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params
  const config = RANGER_SCREENS[screen as RangerScreen]
  if (!config) notFound()
  return <RangerFrame src={config.src} title={`Ranger · ${config.label}`} />
}

export function generateStaticParams() {
  return Object.keys(RANGER_SCREENS).map((screen) => ({ screen }))
}
