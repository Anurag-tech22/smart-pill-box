import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  Info,
  ListChecks,
  Printer,
  Search,
  X,
} from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { ReportDetailTable } from '../components/reports/ReportDetailTable'
import {
  ReportsChartsGrid,
  type MissedWindowDatum,
} from '../components/reports/ReportsChartsGrid'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import {
  computeAdherenceSummary,
  computeMedicineAdherenceRows,
  computePatientAdherenceSummaries,
  formatShortMonthDay,
  HISTORICAL_DOSE_EVENTS,
  HISTORICAL_DOSE_SLOTS,
} from '../data/adherenceLedgerMockData'
import { getLocalIsoDate, shiftIsoDate } from '../data/caregiverMockData'
import { INITIAL_PATIENTS } from '../data/patientsMockData'
import type { ReportDatePreset, TrendPoint } from '../types/adherence'
import { cn } from '../utils/cn'

function escapeCsvCell(value: string | number): string {
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function CaregiverReportsPage() {
  const todayIso = useMemo(() => getLocalIsoDate(), [])
  const defaultStart8w = useMemo(() => shiftIsoDate(todayIso, -55), [todayIso])

  const [datePreset, setDatePreset] = useState<ReportDatePreset>('8w')
  const [customStart, setCustomStart] = useState(defaultStart8w)
  const [customEnd, setCustomEnd] = useState(todayIso)
  const [patientFilter, setPatientFilter] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [exportMessage, setExportMessage] = useState<string | null>(null)

  const { rangeStart, rangeEnd } = useMemo(() => {
    if (datePreset === '7d') {
      return { rangeStart: shiftIsoDate(todayIso, -6), rangeEnd: todayIso }
    }
    if (datePreset === '30d') {
      return { rangeStart: shiftIsoDate(todayIso, -29), rangeEnd: todayIso }
    }
    if (datePreset === '8w') {
      return { rangeStart: defaultStart8w, rangeEnd: todayIso }
    }
    const start = customStart <= customEnd ? customStart : customEnd
    const end = customEnd >= customStart ? customEnd : customStart
    return { rangeStart: start, rangeEnd: end }
  }, [datePreset, customStart, customEnd, todayIso, defaultStart8w])

  const eventsBySlotId = useMemo(
    () => new Map(HISTORICAL_DOSE_EVENTS.map((ev) => [ev.slotId, ev])),
    [],
  )
  const patientMap = useMemo(
    () => new Map(INITIAL_PATIENTS.map((pat) => [pat.id, pat])),
    [],
  )

  const scopedSlots = useMemo(() => {
    return HISTORICAL_DOSE_SLOTS.filter((slot) => {
      if (patientFilter !== 'All' && slot.patientId !== patientFilter) {
        return false
      }
      if (slot.isFuture) return true
      return slot.dateIso >= rangeStart && slot.dateIso <= rangeEnd
    })
  }, [patientFilter, rangeStart, rangeEnd])

  const allReportRows = useMemo(
    () => computeMedicineAdherenceRows(scopedSlots, eventsBySlotId),
    [scopedSlots, eventsBySlotId],
  )

  const filteredReportRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return allReportRows
    return allReportRows.filter(
      (row) =>
        row.patientName.toLowerCase().includes(query) ||
        row.medicineName.toLowerCase().includes(query) ||
        row.category.toLowerCase().includes(query),
    )
  }, [allReportRows, searchQuery])

  // Further narrow slot set when search query is active so summary/charts stay aligned with displayed rows
  const displayedSlots = useMemo(() => {
    if (!searchQuery.trim()) return scopedSlots
    const allowedPairs = new Set(
      filteredReportRows.map((r) => `${r.patientId}::${r.medicineId}`),
    )
    return scopedSlots.filter(
      (slot) =>
        slot.isFuture || allowedPairs.has(`${slot.patientId}::${slot.medicineId}`),
    )
  }, [scopedSlots, searchQuery, filteredReportRows])

  const summary = useMemo(
    () => computeAdherenceSummary(displayedSlots, eventsBySlotId),
    [displayedSlots, eventsBySlotId],
  )

  const patientComparisonRows = useMemo(() => {
    const allPatients = computePatientAdherenceSummaries(
      displayedSlots,
      eventsBySlotId,
    )
    return allPatients.filter((p) => p.eligibleScheduled > 0)
  }, [displayedSlots, eventsBySlotId])

  const timeSeries = useMemo<TrendPoint[]>(() => {
    const eligible = displayedSlots.filter((s) => !s.isFuture)
    const uniqueDates = Array.from(new Set(eligible.map((s) => s.dateIso))).sort()

    if (uniqueDates.length <= 14) {
      return uniqueDates.map((dateIso) => {
        const daySlots = eligible.filter((s) => s.dateIso === dateIso)
        let takenCount = 0
        let missedCount = 0
        for (const s of daySlots) {
          const ev = eventsBySlotId.get(s.id)
          if (ev?.outcome === 'Taken') takenCount += 1
          if (ev?.outcome === 'Missed') missedCount += 1
        }
        return {
          label: formatShortMonthDay(dateIso),
          fullLabel: formatShortMonthDay(dateIso),
          adherencePercent:
            daySlots.length > 0
              ? Math.round((takenCount / daySlots.length) * 100)
              : 0,
          takenCount,
          eligibleCount: daySlots.length,
          missedCount,
        }
      })
    }

    const weekIndexes = Array.from(
      new Set(eligible.map((s) => s.weekIndex)),
    ).sort((a, b) => a - b)

    return weekIndexes.map((weekIdx) => {
      const wSlots = eligible.filter((s) => s.weekIndex === weekIdx)
      let takenCount = 0
      let missedCount = 0
      for (const s of wSlots) {
        const ev = eventsBySlotId.get(s.id)
        if (ev?.outcome === 'Taken') takenCount += 1
        if (ev?.outcome === 'Missed') missedCount += 1
      }
      return {
        label: `W${weekIdx + 1}`,
        fullLabel: `Week ${weekIdx + 1}`,
        adherencePercent:
          wSlots.length > 0 ? Math.round((takenCount / wSlots.length) * 100) : 0,
        takenCount,
        eligibleCount: wSlots.length,
        missedCount,
      }
    })
  }, [displayedSlots, eventsBySlotId])

  const missedByWindow = useMemo<MissedWindowDatum[]>(() => {
    const windows: Array<'Morning' | 'Afternoon' | 'Evening'> = [
      'Morning',
      'Afternoon',
      'Evening',
    ]
    const eligible = displayedSlots.filter((s) => !s.isFuture)

    return windows.map((windowName) => {
      const winSlots = eligible.filter((s) => s.timeWindow === windowName)
      let missedCount = 0
      for (const s of winSlots) {
        if (eventsBySlotId.get(s.id)?.outcome === 'Missed') {
          missedCount += 1
        }
      }
      return {
        window: windowName,
        missedCount,
        eligibleCount: winSlots.length,
        missRatePercent:
          winSlots.length > 0
            ? Math.round((missedCount / winSlots.length) * 100)
            : 0,
      }
    })
  }, [displayedSlots, eventsBySlotId])

  const hasActiveFilters =
    datePreset !== '8w' || patientFilter !== 'All' || searchQuery.trim() !== ''

  const handleClearFilters = () => {
    setDatePreset('8w')
    setCustomStart(defaultStart8w)
    setCustomEnd(todayIso)
    setPatientFilter('All')
    setSearchQuery('')
  }

  const handleExportCsv = () => {
    const selectedPatientLabel =
      patientFilter === 'All'
        ? 'All Patients'
        : (patientMap.get(patientFilter)?.fullName ?? patientFilter)

    const lines: string[] = [
      [
        'Report',
        'MedBox Care Demonstration Adherence Report',
      ]
        .map(escapeCsvCell)
        .join(','),
      ['Date Range', `${rangeStart} to ${rangeEnd}`].map(escapeCsvCell).join(','),
      ['Patient Filter', selectedPatientLabel].map(escapeCsvCell).join(','),
      [
        'Overall Adherence (%)',
        `${summary.adherencePercent}% (${summary.takenCount} taken / ${summary.eligibleScheduled} eligible; ${summary.excludedFuture} future excluded)`,
      ]
        .map(escapeCsvCell)
        .join(','),
      [
        'Clinical Note',
        'Demonstration mock data. Compartment sensor events indicate box access and do not verify physical swallowing.',
      ]
        .map(escapeCsvCell)
        .join(','),
      '',
      [
        'Patient',
        'Medicine',
        'Strength',
        'Category',
        'Scheduled Doses (Eligible)',
        'Taken Doses',
        'Missed Doses',
        'Adherence (%)',
      ]
        .map(escapeCsvCell)
        .join(','),
      ...filteredReportRows.map((row) =>
        [
          row.patientName,
          row.medicineName,
          row.strength,
          row.category,
          row.eligibleScheduled,
          row.takenCount,
          row.missedCount,
          `${row.adherencePercent}%`,
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ]

    const blob = new Blob([lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `medbox-adherence-report-${rangeStart}-to-${rangeEnd}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    setExportMessage(
      `Exported ${filteredReportRows.length} report rows to CSV (${rangeStart} to ${rangeEnd}).`,
    )
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <PageContainer
      eyebrow="Insights · Demonstration Report Builder"
      breadcrumbs={['Caregiver', 'Insights', 'Reports & History']}
      title="Reports & History"
      description="Filter historical adherence summaries by date range and patient, export CSV, or print a clinical report."
      actions={
        <div className="print:hidden flex flex-wrap items-center gap-2.5">
          <Badge tone="emerald" dot>
            Demonstration Data
          </Badge>
          <Button
            variant="outline"
            size="md"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={handlePrint}
          >
            Print Report
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      }
    >
      {/* Print-only metadata summary */}
      <div className="mb-4 hidden rounded-xl border border-slate-200 p-4 print:block">
        <p className="text-sm font-bold text-navy-900">
          MedBox Care — Demonstration Medication Adherence Report
        </p>
        <p className="mt-1 text-xs text-navy-700">
          Range: {formatShortMonthDay(rangeStart)} – {formatShortMonthDay(rangeEnd)} · Patient:{' '}
          {patientFilter === 'All'
            ? 'All Patients'
            : (patientMap.get(patientFilter)?.fullName ?? 'Selected Patient')}
        </p>
      </div>

      {exportMessage && (
        <div
          role="status"
          className="print:hidden mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            {exportMessage}
          </span>
          <button
            type="button"
            onClick={() => setExportMessage(null)}
            aria-label="Dismiss notification"
            className="focus-ring rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Accuracy & Demonstration Notice */}
      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-navy-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <p>
          <strong className="font-semibold text-navy-900">
            Demonstration Report Scope:
          </strong>{' '}
          Showing {formatShortMonthDay(rangeStart)} –{' '}
          {formatShortMonthDay(rangeEnd)} ({summary.excludedFuture} upcoming
          future doses excluded from adherence calculations). Compartment logs do
          not prove ingestion.
        </p>
      </div>

      {/* Filters Toolbar */}
      <Card padding="md" className="print:hidden mb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700">
              <Calendar className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Date Range:
            </span>
            {(
              [
                { id: '7d', label: 'Last 7 Days' },
                { id: '30d', label: 'Last 30 Days' },
                { id: '8w', label: 'Last 8 Weeks' },
                { id: 'custom', label: 'Custom' },
              ] as const
            ).map((preset) => {
              const active = datePreset === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setDatePreset(preset.id)}
                  aria-pressed={active}
                  className={cn(
                    'focus-ring rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                      : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50',
                  )}
                >
                  {preset.label}
                </button>
              )
            })}

            {datePreset === 'custom' && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor="report-start-date">
                  Custom start date
                </label>
                <input
                  id="report-start-date"
                  type="date"
                  value={customStart}
                  onChange={(e) => {
                    if (e.target.value) setCustomStart(e.target.value)
                  }}
                  className="focus-ring h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-navy-900 tabular-nums"
                />
                <span className="text-xs text-navy-400">to</span>
                <label className="sr-only" htmlFor="report-end-date">
                  Custom end date
                </label>
                <input
                  id="report-end-date"
                  type="date"
                  value={customEnd}
                  onChange={(e) => {
                    if (e.target.value) setCustomEnd(e.target.value)
                  }}
                  className="focus-ring h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-navy-900 tabular-nums"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
              <span className="text-navy-500">Patient:</span>
              <select
                aria-label="Filter report by patient"
                value={patientFilter}
                onChange={(e) => setPatientFilter(e.target.value)}
                className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <option value="All">All Patients (12)</option>
                {INITIAL_PATIENTS.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.fullName}
                  </option>
                ))}
              </select>
            </label>

            <div className="relative w-full sm:w-56">
              <label htmlFor="report-search" className="sr-only">
                Search report table
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
                aria-hidden="true"
              />
              <input
                id="report-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient or medicine..."
                className="focus-ring h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-8 pl-9 text-xs text-navy-900 placeholder:text-navy-400 focus:border-emerald-500 focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="focus-ring absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-navy-400 hover:text-navy-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Summary Cards */}
      <section aria-label="Report summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Overall Adherence"
            value={`${summary.adherencePercent}%`}
            supportingText="Taken ÷ eligible scheduled"
            trendLabel="Future excluded"
            icon={Activity}
            tone="emerald"
          />
          <StatCard
            label="Total Scheduled Doses"
            value={summary.eligibleScheduled.toLocaleString()}
            supportingText="Eligible doses in range"
            trendLabel={`${summary.excludedFuture} future excluded`}
            icon={ListChecks}
            tone="navy"
          />
          <StatCard
            label="Doses Taken"
            value={summary.takenCount.toLocaleString()}
            supportingText="Recorded compartment events"
            trendLabel={`${summary.heldCount} holds`}
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Missed Doses"
            value={summary.missedCount.toLocaleString()}
            supportingText="Unlogged elapsed windows"
            trendLabel={summary.missedCount > 0 ? 'Attention items' : 'None'}
            icon={AlertTriangle}
            tone={summary.missedCount > 0 ? 'rose' : 'emerald'}
          />
        </div>
      </section>

      {/* Report Visualizations */}
      <section aria-label="Report analytics charts" className="mt-6">
        <ReportsChartsGrid
          timeSeries={timeSeries}
          medicineRows={filteredReportRows}
          patientRows={patientComparisonRows}
          missedByWindow={missedByWindow}
        />
      </section>

      {/* Detailed Report Table */}
      <section aria-label="Detailed report table" className="mt-6">
        <ReportDetailTable
          rows={filteredReportRows}
          totalCount={allReportRows.length}
        />
      </section>
    </PageContainer>
  )
}
