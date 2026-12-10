'use client'

import { useState, useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  Timer, TrendingUp, TrendingDown, Clock, Activity,
  Zap, Search, ChevronDown, Calendar, XCircle, ArrowUpDown, Radio,
  Pencil, RotateCcw, X, Download, Bookmark, SlidersHorizontal, MapPin, Box,
  CheckSquare, Square,
} from 'lucide-react'
import { Button } from '@/app/components/ui/Button'
import { RuntimeCard } from '@/app/components/edge/RuntimeCard'
import { MeterConfigModal } from '@/app/components/edge/MeterConfigModal'
import { runtimeSensors } from '@/app/lib/edge-data'
import type { SensorStatus } from '@/app/lib/models'

type PeriodFilter = '8h' | '12h' | '24h' | 'custom'
type StatusFilter = 'all' | SensorStatus
type SortBy = 'hours_desc' | 'hours_asc' | 'name' | 'delta'

const rangePresets: { key: Exclude<PeriodFilter, 'custom'>; label: string }[] = [
  { key: '8h', label: 'Past 8 Hours' },
  { key: '12h', label: 'Past 12 Hours' },
  { key: '24h', label: 'Past 24 Hours' },
]

export default function RuntimePage() {
  const [period, setPeriod] = useState<PeriodFilter>('24h')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sortBy, setSortBy] = useState<SortBy>('hours_desc')
  const [searchQuery, setSearchQuery] = useState('')
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [dateFrom, setDateFrom] = useState('2026-01-28')
  const [dateTo, setDateTo] = useState('2026-02-26')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showEditModal, setShowEditModal] = useState(false)
  const [editSensorId, setEditSensorId] = useState<string | null>(null)
  const [resetIds, setResetIds] = useState<Set<string>>(new Set())
  const [kpiPortal, setKpiPortal] = useState<HTMLElement | null>(null)
  const [sensorBarPortal, setSensorBarPortal] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setKpiPortal(document.getElementById('runtime-kpi-portal'))
    setSensorBarPortal(document.getElementById('runtime-sensor-bar-portal'))
  }, [])

  function toggleSelection(id: string, value: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (value) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const filtered = useMemo(() => {
    let list = [...runtimeSensors]

    if (statusFilter !== 'all') {
      list = list.filter((s) => s.status === statusFilter)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.assetName.toLowerCase().includes(q) ||
          s.locationName.toLowerCase().includes(q)
      )
    }

    switch (sortBy) {
      case 'hours_desc':
        list.sort((a, b) => b.totalHours - a.totalHours)
        break
      case 'hours_asc':
        list.sort((a, b) => a.totalHours - b.totalHours)
        break
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'delta': {
        const getDelta = (s: typeof list[0]) =>
          s.previousPeriodHours > 0
            ? ((s.totalHours - s.previousPeriodHours) / s.previousPeriodHours) * 100
            : 0
        list.sort((a, b) => getDelta(b) - getDelta(a))
        break
      }
    }

    return list
  }, [statusFilter, sortBy, searchQuery])

  const totalFleetHours = runtimeSensors.reduce((sum, s) => sum + s.totalHours, 0)
  const previousFleetHours = runtimeSensors.reduce((sum, s) => sum + s.previousPeriodHours, 0)
  const fleetDelta = previousFleetHours > 0
    ? Math.round(((totalFleetHours - previousFleetHours) / previousFleetHours) * 100 * 10) / 10
    : 0
  const avgUptime = Math.round(
    runtimeSensors.filter((s) => s.status !== 'disconnected').reduce((sum, s) => sum + s.uptimePercent, 0) /
    runtimeSensors.filter((s) => s.status !== 'disconnected').length * 10
  ) / 10
  const connectedCount = runtimeSensors.filter((s) => s.status === 'connected').length
  const warningCount = runtimeSensors.filter((s) => s.status === 'warning').length
  const disconnectedCount = runtimeSensors.filter((s) => s.status === 'disconnected').length
  const mostActiveSensor = [...runtimeSensors].sort((a, b) => b.totalHours - a.totalHours)[0]
  const avgDowntime = Math.round((100 - avgUptime) * 10) / 10

  const allSelected = filtered.length > 0 && filtered.every(s => selectedIds.has(s.id))
  const someSelected = selectedIds.size > 0

  function selectAll() {
    setSelectedIds(new Set(filtered.map(s => s.id)))
  }

  function deselectAll() {
    setSelectedIds(new Set())
  }

  const sensorCountBar = (
    <div className="flex justify-center w-full bg-white border-y border-[var(--border-default)]">
      <div className="flex items-center justify-between px-6 py-2 w-full max-w-[1280px] mx-auto">
        <span className="text-[length:var(--font-size-base)] font-semibold text-[var(--color-neutral-12)]">
          {runtimeSensors.length} Sensors
        </span>
        <div className="flex items-center gap-[var(--space-sm)]">
          <Button variant="secondary" size="sm">
            <Download size={14} />
            Export
          </Button>
          {/* Search */}
          <div className="flex items-center gap-[var(--space-xs)] px-3 py-1.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-primary)]">
            <Search size={14} className="text-[var(--color-neutral-7)] shrink-0" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-[120px] text-[length:var(--font-size-sm)] bg-transparent outline-none text-[var(--color-neutral-11)] placeholder:text-[var(--color-neutral-7)]"
            />
          </div>

          {/* Date range picker */}
          <div className="relative">
            <button
              onClick={() => setShowDatePicker((v) => !v)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)] hover:bg-[var(--color-neutral-3)] cursor-pointer transition-colors duration-[var(--duration-fast)]"
            >
              <Calendar size={14} className="text-[var(--color-neutral-7)]" />
              {period === 'custom'
                ? `${new Date(dateFrom + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(dateTo + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                : rangePresets.find((p) => p.key === period)?.label ?? ''}
              <ChevronDown size={14} className="text-[var(--color-neutral-7)]" />
            </button>

            {showDatePicker && (
              <>
                <div className="fixed inset-0 z-[var(--z-dropdown)]" onClick={() => setShowDatePicker(false)} />
                <div className="absolute right-0 top-full mt-1 z-[var(--z-modal)] min-w-[200px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-[var(--shadow-lg)] p-[var(--space-sm)] pb-4 dropdown-animate">
                  <div className="flex flex-col gap-0.5 mb-[var(--space-sm)]">
                    {rangePresets.map((p) => (
                      <button
                        key={p.key}
                        onClick={() => { setPeriod(p.key); setShowDatePicker(false) }}
                        className={`text-left px-[var(--space-sm)] py-[var(--space-xs)] rounded-[var(--radius-legacy-md)] text-[length:var(--font-size-sm)] font-medium cursor-pointer transition-colors duration-[var(--duration-fast)] whitespace-nowrap ${
                          period === p.key
                            ? 'bg-[var(--color-accent-1)] text-[var(--color-accent-9)]'
                            : 'text-[var(--color-neutral-11)] hover:bg-[var(--color-neutral-3)]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="h-px bg-[var(--border-subtle)] my-[var(--space-xs)]" />

                  <div className="px-[var(--space-sm)] pt-3">
                    <span className="text-[length:var(--font-size-xs)] font-semibold uppercase tracking-[0.04em] text-[var(--color-neutral-8)]">
                      Custom Range
                    </span>
                    <div className="flex items-center gap-[var(--space-xs)] mt-[var(--space-xs)] py-3">
                      <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="flex-1 px-2 py-1.5 rounded-[var(--radius-legacy-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[length:var(--font-size-sm)] text-[var(--color-neutral-11)] outline-none"
                      />
                      <span className="text-[length:var(--font-size-xs)] text-[var(--color-neutral-7)]">to</span>
                      <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="flex-1 px-2 py-1.5 rounded-[var(--radius-legacy-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[length:var(--font-size-sm)] text-[var(--color-neutral-11)] outline-none"
                      />
                    </div>
                    <Button variant="primary" size="sm" className="w-full mt-[var(--space-sm)]" onClick={() => { setPeriod('custom'); setShowDatePicker(false) }}>
                      Apply
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  const kpiStrip = (
    <div className="flex flex-col items-center gap-3 pt-3 pb-6">
      {/* Filter chips + Sort + Actions */}
      <div className="flex items-center justify-between px-6 w-full max-w-[1280px]">
        <div className="flex items-center gap-[var(--space-xs)]">
          <button
            onClick={() => setStatusFilter(statusFilter === 'connected' ? 'all' : 'connected')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-xs)] border text-[length:var(--font-size-sm)] font-medium cursor-pointer transition-colors duration-[var(--duration-fast)] ${
              statusFilter === 'connected'
                ? 'bg-[var(--color-accent-1)] border-[var(--color-accent-4)] text-[var(--color-accent-11)]'
                : 'bg-[var(--surface-primary)] border-[var(--border-default)] text-[var(--color-neutral-11)] hover:bg-[var(--color-neutral-3)]'
            }`}
          >
            <SlidersHorizontal size={13} />
            Status: Connected
            <ChevronDown size={13} />
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)] hover:bg-[var(--color-neutral-3)] cursor-pointer transition-colors duration-[var(--duration-fast)]">
            <MapPin size={13} />
            Location
            <ChevronDown size={13} />
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)] hover:bg-[var(--color-neutral-3)] cursor-pointer transition-colors duration-[var(--duration-fast)]">
            <Box size={13} />
            Asset
            <ChevronDown size={13} />
          </button>
          <button
            onClick={() => { setStatusFilter('all'); setSearchQuery('') }}
            className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-accent-9)] hover:text-[var(--color-accent-11)] cursor-pointer transition-colors duration-[var(--duration-fast)] ml-1"
          >
            Reset
          </button>
        </div>

        <div className="flex items-center gap-[var(--space-sm)]">
          {/* Sort */}
          <div className="relative flex items-center">
            <ArrowUpDown size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-neutral-7)] pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="appearance-none pl-8 pr-7 py-1.5 rounded-[var(--radius-xs)] text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)] cursor-pointer outline-none bg-transparent"
            >
              <option value="hours_desc">Most Hours</option>
              <option value="hours_asc">Least Hours</option>
              <option value="name">Name A-Z</option>
              <option value="delta">Biggest Change</option>
            </select>
            <ChevronDown size={14} className="absolute right-1 top-1/2 -translate-y-1/2 text-[var(--color-neutral-7)] pointer-events-none" />
          </div>

          <button className="text-[length:var(--font-size-sm)] font-semibold text-[var(--color-accent-9)] hover:underline cursor-pointer">
            Save View
          </button>
          <button className="flex items-center gap-1 text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-11)] hover:text-[var(--color-neutral-12)] cursor-pointer">
            Saved Views
            <ChevronDown size={13} />
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-4 gap-[var(--space-md)] px-6 pt-6 pb-3 w-full max-w-[1280px]">
        {/* Total Runtime */}
        <div className="flex items-center justify-between rounded-[20px] bg-[var(--color-accent-1)] border border-[var(--color-accent-3)] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-[56px] h-[56px] shrink-0 rounded-[16px] border border-[var(--color-accent-3)]">
              <Clock size={20} className="text-[var(--color-accent-9)]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[length:var(--font-size-xs)] font-semibold uppercase tracking-[0.06em] text-[var(--color-neutral-11)]">Total<br />Runtime</span>
              <div className="flex items-center gap-1 mt-0.5 hidden">
                <TrendingUp size={12} className="text-[var(--color-success)]" />
                <span className="text-[length:var(--font-size-xs)] font-medium text-[var(--color-success)]">+2%</span>
              </div>
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center">
            <span className="text-[length:var(--font-size-3xl)] font-bold text-[var(--color-neutral-12)] leading-none">{Math.round(totalFleetHours).toLocaleString()}</span>
            <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-8)] mt-1">Hours</span>
          </div>
        </div>

        {/* Average Uptime */}
        <div className="flex items-center justify-between rounded-[20px] bg-[var(--color-success-light)] border border-[var(--color-success-border)] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-[56px] h-[56px] shrink-0 rounded-[16px] border border-[var(--color-success-border)]">
              <Activity size={20} className="text-[var(--color-success)]" />
            </div>
            <div className="flex flex-col min-w-0 max-w-[80px]">
              <span className="text-[length:var(--font-size-xs)] font-semibold uppercase tracking-[0.06em] text-[var(--color-neutral-11)]">Average Uptime</span>
            </div>
          </div>
          <div className="shrink-0">
            <UptimeRingSmall percent={avgUptime} />
          </div>
        </div>

        {/* Total Downtime */}
        <div className="flex items-center justify-between rounded-[20px] bg-[var(--color-error-light)] border border-[var(--color-error-border)] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-[56px] h-[56px] shrink-0 rounded-[16px] border border-[var(--color-error-border)]">
              <XCircle size={20} className="text-[var(--color-error)]" />
            </div>
            <div className="flex flex-col min-w-0 max-w-[80px]">
              <span className="text-[length:var(--font-size-xs)] font-semibold uppercase tracking-[0.06em] text-[var(--color-neutral-11)]">Total Downtime</span>
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center">
            <span className="text-[length:var(--font-size-3xl)] font-bold text-[var(--color-neutral-12)] leading-none">{avgDowntime}</span>
            <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-8)] mt-1">Hours</span>
          </div>
        </div>

        {/* Overloaded */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'warning' ? 'all' : 'warning')}
          className={`flex items-center justify-between rounded-[20px] border px-4 py-3 cursor-pointer transition-all duration-[var(--duration-normal)] ease-[var(--ease-default)] ${statusFilter === 'warning' ? 'bg-[var(--color-warning-light)] border-[var(--color-warning)] ring-2 ring-[var(--color-warning)]/30 shadow-md' : 'bg-[var(--color-warning-light)] border-[var(--color-warning-border)] hover:bg-[var(--color-warning-light)] hover:border-[var(--color-warning)] hover:shadow-sm'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-[56px] h-[56px] shrink-0 rounded-[16px] bg-[var(--color-warning-light)] border border-[var(--color-warning-border)]">
              <Radio size={20} className="text-[var(--color-warning)]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[length:var(--font-size-xs)] font-semibold uppercase tracking-[0.06em] text-[var(--color-neutral-11)]">Overloaded<br />Sensors</span>
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center">
            <span className="text-[length:var(--font-size-3xl)] font-bold text-[var(--color-neutral-12)] leading-none">{warningCount}</span>
            <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-neutral-8)] mt-1">Sensors</span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col items-center w-full">
      {sensorBarPortal && createPortal(sensorCountBar, sensorBarPortal)}
      {kpiPortal && createPortal(kpiStrip, kpiPortal)}

      {/* Sensor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-[var(--space-md)] px-6 pb-6 w-full max-w-[1280px]">
        {filtered.map((sensor, i) => (
          <div key={sensor.id} className="card-animate" style={{ animationDelay: `${i * 60}ms` }}>
            <RuntimeCard
              sensor={sensor}
              selected={selectedIds.has(sensor.id)}
              onSelectChange={(val) => toggleSelection(sensor.id, val)}
              onEdit={() => { setEditSensorId(sensor.id); setShowEditModal(true) }}
              reset={resetIds.has(sensor.id)}
            />
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-[var(--space-3xl)] text-center">
          <Clock size={40} className="text-[var(--color-neutral-5)] mb-3" />
          <h4 className="text-[length:var(--font-size-base)] font-semibold text-[var(--color-neutral-11)]">
            No sensors found
          </h4>
          <p className="mt-1 text-[length:var(--font-size-sm)] text-[var(--color-neutral-8)]">
            Try adjusting your filters or search query
          </p>
        </div>
      )}

      {/* Floating selection banner */}
      {selectedIds.size > 0 && (
        <div className="sticky bottom-6 z-[var(--z-sticky)] flex items-center gap-4 px-5 py-3 rounded-[var(--radius-sm)] bg-[var(--color-neutral-12)] text-white shadow-[var(--shadow-lg)] mx-auto w-fit">
          <span className="text-[length:var(--font-size-base)] font-medium whitespace-nowrap">
            {selectedIds.size} Sensor{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
          <div className="w-px h-5 bg-white/20" />
          <button
            onClick={allSelected ? deselectAll : selectAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-legacy-md)] bg-white/10 hover:bg-white/20 text-[length:var(--font-size-base)] font-medium cursor-pointer transition-colors duration-[var(--duration-fast)]"
          >
            {allSelected ? (
              <><CheckSquare size={14} /> Deselect all</>
            ) : (
              <><Square size={14} /> Select all</>
            )}
          </button>
          <button
            onClick={() => { setEditSensorId([...selectedIds][0]); setShowEditModal(true) }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-legacy-md)] bg-white/10 hover:bg-white/20 text-[length:var(--font-size-base)] font-medium cursor-pointer transition-colors duration-[var(--duration-fast)]"
          >
            <Pencil size={14} />
            Edit
          </button>
          <button
            onClick={deselectAll}
            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/15 cursor-pointer transition-colors duration-[var(--duration-fast)] ml-1"
            aria-label="Clear selection"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Edit Runtime Modal */}
      {editSensorId && (() => {
        const s = runtimeSensors.find((s) => s.id === editSensorId)
        if (!s) return null
        return (
          <MeterConfigModal
            open={showEditModal}
            onOpenChange={(open) => { setShowEditModal(open); if (!open) setEditSensorId(null) }}
            sensorName={s.name}
            totalRuntime={s.totalHours}
            existingMeterName={s.meterName}
            syncEnabled={s.meterSyncEnabled}
            runtimeThreshold={s.runtimeThreshold}
            onReset={() => {
              setResetIds((prev) => new Set(prev).add(s.id))
            }}
          />
        )
      })()}
    </div>
  )
}

function UptimeRingSmall({ percent }: { percent: number }) {
  const size = 80
  const stroke = 5
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percent / 100) * circumference

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-success-border)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="var(--color-success)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000"
        />
      </svg>
      <span className="absolute text-[length:var(--font-size-md)] font-bold text-[var(--color-neutral-12)]">
        {Math.round(percent)}%
      </span>
    </div>
  )
}
