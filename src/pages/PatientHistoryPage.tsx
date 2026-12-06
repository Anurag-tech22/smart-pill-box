import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Info,
  Printer,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageContainer } from '../components/layout/PageContainer'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { usePatientPortal } from '../context/usePatientPortal'
import { getLocalIsoDate, shiftIsoDate } from '../data/caregiverMockData'
import {
  getActiveDemoPatient,
  PATIENT_MEDICINE_GUIDES,
} from '../data/patientPortalMockData'
import type { BadgeTone } from '../types/navigation'
import type { PatientDoseStatus } from '../types/patientPortal'
import { cn } from '../utils/cn'

type HistoryRangePreset = '7d' | '30d' | '8w' | 'all'
type HistoryStatusFilter = 'All' | PatientDoseStatus

const STATUS_BADGE_TONE: Record<PatientDoseStatus, BadgeTone> = {
  Taken: 'emerald',
  Upcoming: 'navy',
  Missed: 'rose',
  Held: 'amber',
}

function escapeCsvCell(value: string | number): string {
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function PatientHistoryPage() {
  const navigate = useNavigate()
  const todayIso = useMemo(() => getLocalIsoDate(), [])
  const patient = useMemo(() => getActiveDemoPatient(), [])
  const { historyRecords } = usePatientPortal()

  const [rangePreset, setRangePreset] = useState<HistoryRangePreset>('30d')
  const [medicineFilter, setMedicineFilter] = useState<string>('All')
  const [statusFilter, setStatusFilter] = useState<HistoryStatusFilter>('All')
  const [exportNote, setExportNote] = useState<string | null>(null)

  const medicineOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const guide of PATIENT_MEDICINE_GUIDES) {
      map.set(guide.id, `${guide.medicineName} ${guide.strength}`)
    }
    for (const record of historyRecords) {
      if (!map.has(record.medicineId)) {
        map.set(
          record.medicineId,
          `${record.medicineName} ${record.dosage}`.trim(),
        )
      }
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }))
  }, [historyRecords])

  const rangeFilteredRecords = useMemo(() => {
    const startCutoff =
      rangePreset === '7d'
        ? shiftIsoDate(todayIso, -6)
        : rangePreset === '30d'
          ? shiftIsoDate(todayIso, -29)
          : rangePreset === '8w'
            ? shiftIsoDate(todayIso, -55)
            : '0000-01-01'

    return historyRecords.filter((record) => {
      if (medicineFilter !== 'All' && record.medicineId !== medicineFilter) {
        return false
      }
      if (record.isFuture) {
        return true
      }
      return record.dateIso >= startCutoff
    })
  }, [historyRecords, rangePreset, medicineFilter, todayIso])

  const summary = useMemo(() => {
    const eligible = rangeFilteredRecords.filter((r) => !r.isFuture)
    const taken = eligible.filter((r) => r.eventStatus === 'Taken').length
    const missed = eligible.filter((r) => r.eventStatus === 'Missed').length
    const upcoming = rangeFilteredRecords.filter((r) => r.isFuture).length
    const adherencePercent =
      eligible.length > 0 ? Math.round((taken / eligible.length) * 100) : 0

    return {
      eligibleCount: eligible.length,
      taken,
      missed,
      upcoming,
      adherencePercent,
    }
  }, [rangeFilteredRecords])

  const displayedRecords = useMemo(() => {
    if (statusFilter === 'All') return rangeFilteredRecords
    return rangeFilteredRecords.filter((r) => r.eventStatus === statusFilter)
  }, [rangeFilteredRecords, statusFilter])

  const dailySummaryStrip = useMemo(() => {
    const days: Array<{
      dateIso: string
      label: string
      taken: number
      total: number
    }> = []

    for (let offset = 6; offset >= 0; offset--) {
      const dateIso = shiftIsoDate(todayIso, -offset)
      const dayRecords = historyRecords.filter(
        (r) => !r.isFuture && r.dateIso === dateIso,
      )
      const taken = dayRecords.filter((r) => r.eventStatus === 'Taken').length
      const [y, m, d] = dateIso.split('-').map(Number)
      const weekday = new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
      }).format(new Date(y, m - 1, d))

      days.push({
        dateIso,
        label: offset === 0 ? 'Today' : weekday,
        taken,
        total: dayRecords.length,
      })
    }
    return days
  }, [historyRecords, todayIso])

  const hasActiveFilters =
    rangePreset !== '30d' || medicineFilter !== 'All' || statusFilter !== 'All'

  const handleExportCsv = () => {
    const lines: string[] = [
      ['Report', `Patient Dose History — ${patient.fullName} (#${patient.boxId})`]
        .map(escapeCsvCell)
        .join(','),
      [
        'Note',
        'Demonstration data. Scheduled dose windows and recorded dose events are separated; future upcoming doses are excluded from adherence.',
      ]
        .map(escapeCsvCell)
        .join(','),
      '',
      [
        'Date',
        'Scheduled Time',
        'Window Status',
        'Medicine',
        'Dosage',
        'Recorded Event Status',
        'Event Source',
        'Recorded Time',
        'Details',
      ]
        .map(escapeCsvCell)
        .join(','),
      ...displayedRecords.map((r) =>
        [
          r.dateIso,
          r.scheduledTime,
          r.scheduledWindowStatus,
          r.medicineName,
          r.dosage,
          r.eventStatus,
          r.eventSource,
          r.recordedAt,
          r.eventNote,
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
    link.download = `patient-dose-history-${rangePreset}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    setExportNote(`Exported ${displayedRecords.length} history rows to CSV.`)
  }

  return (
    <PageContainer
      eyebrow={`Patient Portal · ${patient.fullName}`}
      breadcrumbs={['Patient Portal', 'My Daily Care', 'Dose History']}
      title="Dose History"
      description="Review your past taken, missed, and upcoming scheduled medication records."
      maxWidth="narrow"
      actions={
        <div className="print:hidden flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="md"
            leftIcon={<Clock className="h-4 w-4 text-emerald-600" />}
            onClick={() => navigate('/patient/today')}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="md"
            leftIcon={<BookOpenCheck className="h-4 w-4 text-emerald-600" />}
            onClick={() => navigate('/patient/instructions')}
          >
            Instructions
          </Button>
          <Button
            variant="outline"
            size="md"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={() => window.print()}
          >
            Print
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
      {/* Clear distinction notice */}
      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-navy-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <p>
          <strong className="font-semibold text-navy-900">
            Scheduled Windows vs. Recorded Events (Demo Data):
          </strong>{' '}
          Each row separates your scheduled medication window from the recorded
          event. Upcoming future windows are excluded from your adherence
          percentage, and box access logs do not prove physical swallowing.
        </p>
      </div>

      {exportNote && (
        <div
          role="status"
          className="print:hidden mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <span>{exportNote}</span>
          <button
            type="button"
            onClick={() => setExportNote(null)}
            className="focus-ring rounded px-2 py-0.5 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Daily Adherence Summary Cards */}
      <section aria-label="Dose history summary">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Eligible Adherence"
            value={`${summary.adherencePercent}%`}
            supportingText={`${summary.taken} of ${summary.eligibleCount} eligible`}
            icon={Activity}
            tone="emerald"
          />
          <StatCard
            label="Taken Events"
            value={summary.taken}
            supportingText="Confirmed / sensor logs"
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Missed Windows"
            value={summary.missed}
            supportingText="Unlogged past windows"
            icon={AlertTriangle}
            tone={summary.missed > 0 ? 'rose' : 'emerald'}
          />
          <StatCard
            label="Upcoming Scheduled"
            value={summary.upcoming}
            supportingText="Future (excluded)"
            icon={Clock}
            tone="navy"
          />
        </div>
      </section>

      {/* Last 7 Days Daily Summary Strip */}
      <Card padding="md" className="mt-6">
        <CardHeader
          title="Recent 7-Day Daily Summary"
          description="Taken events out of completed daily scheduled windows"
        />
        <div className="mt-4 grid grid-cols-7 gap-2">
          {dailySummaryStrip.map((day) => (
            <div
              key={day.dateIso}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/70 px-1.5 py-2.5 text-center"
            >
              <span className="text-[11px] font-semibold text-navy-600">
                {day.label}
              </span>
              <span className="mt-1 text-sm font-bold text-navy-900 tabular-nums">
                {day.taken}/{day.total}
              </span>
              <span className="mt-0.5 text-[10px] text-emerald-700 tabular-nums">
                {day.total > 0
                  ? `${Math.round((day.taken / day.total) * 100)}%`
                  : '—'}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Filters */}
      <Card padding="md" className="print:hidden mt-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700">
              <Calendar className="h-4 w-4 text-emerald-600" />
              Range:
            </span>
            {(
              [
                { id: '7d', label: 'Last 7 Days' },
                { id: '30d', label: 'Last 30 Days' },
                { id: '8w', label: 'Last 8 Weeks' },
                { id: 'all', label: 'All + Upcoming' },
              ] as const
            ).map((preset) => {
              const active = rangePreset === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setRangePreset(preset.id)}
                  aria-pressed={active}
                  className={cn(
                    'focus-ring rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50',
                  )}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
              <span className="text-navy-500">Medicine:</span>
              <select
                aria-label="Filter history by medicine"
                value={medicineFilter}
                onChange={(e) => setMedicineFilter(e.target.value)}
                className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <option value="All">All Medicines</option>
                {medicineOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
              <span className="text-navy-500">Status:</span>
              <select
                aria-label="Filter history by dose status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as HistoryStatusFilter)
                }
                className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Taken">Taken</option>
                <option value="Missed">Missed</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Held">Held</option>
              </select>
            </label>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setRangePreset('30d')
                  setMedicineFilter('All')
                  setStatusFilter('All')
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Historical Dose Records Table */}
      <section aria-label="Historical dose records" className="mt-6">
        <Card padding="md">
          <CardHeader
            title="Scheduled Windows & Recorded Events"
            description={`Showing ${displayedRecords.length} demonstration records`}
          />

          {displayedRecords.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
              <p className="text-sm font-semibold text-navy-900">
                No dose records match your current filter
              </p>
              <p className="mt-1 text-xs text-navy-500">
                Try expanding the date range or selecting All Medicines.
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setRangePreset('30d')
                    setMedicineFilter('All')
                    setStatusFilter('All')
                  }}
                >
                  Reset filters
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Mobile cards */}
              <ul className="mt-4 space-y-3 md:hidden print:hidden">
                {displayedRecords.slice(0, 40).map((record) => (
                  <li
                    key={record.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-navy-900">
                          {record.medicineName} {record.dosage}
                        </p>
                        <p className="text-xs text-navy-600 tabular-nums">
                          Scheduled: {record.dateLabel} · {record.scheduledTime}
                        </p>
                      </div>
                      <Badge tone={STATUS_BADGE_TONE[record.eventStatus]} dot>
                        {record.eventStatus}
                      </Badge>
                    </div>
                    <p className="mt-2 border-t border-slate-200/70 pt-2 text-xs text-navy-600">
                      <span className="font-medium text-navy-800">
                        {record.eventSource}
                      </span>{' '}
                      · {record.recordedAt}
                    </p>
                  </li>
                ))}
              </ul>

              {/* Desktop / Tablet / Print Table */}
              <div className="mt-4 hidden overflow-x-auto md:block print:block">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
                      <th scope="col" className="py-3 pr-4">
                        Scheduled Date & Time
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Medicine
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Window Type
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Recorded Event
                      </th>
                      <th scope="col" className="py-3 pl-3">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {displayedRecords.slice(0, 60).map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4 tabular-nums">
                          <p className="font-semibold text-navy-900">
                            {record.dateLabel}
                          </p>
                          <p className="text-xs text-navy-500">
                            Scheduled {record.scheduledTime}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold text-navy-900">
                            {record.medicineName}{' '}
                            <span className="font-normal text-navy-600">
                              {record.dosage}
                            </span>
                          </p>
                        </td>
                        <td className="px-3 py-3 text-xs text-navy-600">
                          {record.scheduledWindowStatus}
                        </td>
                        <td className="px-3 py-3">
                          <p className="text-xs font-semibold text-navy-800">
                            {record.eventSource} · {record.recordedAt}
                          </p>
                          <p className="text-[11px] text-navy-500">
                            {record.eventNote}
                          </p>
                        </td>
                        <td className="py-3 pl-3">
                          <Badge
                            tone={STATUS_BADGE_TONE[record.eventStatus]}
                            dot
                          >
                            {record.eventStatus}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      </section>
    </PageContainer>
  )
}
