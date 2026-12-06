import { useEffect } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  Pill,
  X,
} from 'lucide-react'
import { formatShortMonthDay } from '../../data/adherenceLedgerMockData'
import type { MedicineRecord } from '../../types/medicine'
import type {
  AdherenceStatusTier,
  DoseEventRecord,
  MedicineAdherenceBreakdown,
  PatientAdherenceSummary,
  TrendPoint,
} from '../../types/adherence'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export interface PatientAdherenceDrawerProps {
  patientSummary: PatientAdherenceSummary | null
  medicineBreakdown: MedicineAdherenceBreakdown[]
  recentEvents: DoseEventRecord[]
  missedEvents: DoseEventRecord[]
  dailyTimeline: TrendPoint[]
  medicineMap: Map<string, MedicineRecord>
  onClose: () => void
}

const STATUS_TONE: Record<AdherenceStatusTier, BadgeTone> = {
  Good: 'emerald',
  'Needs Attention': 'amber',
  Critical: 'rose',
}

const OUTCOME_TONE: Record<'Taken' | 'Missed' | 'Held', BadgeTone> = {
  Taken: 'emerald',
  Missed: 'rose',
  Held: 'amber',
}

export function PatientAdherenceDrawer({
  patientSummary,
  medicineBreakdown,
  recentEvents,
  missedEvents,
  dailyTimeline,
  medicineMap,
  onClose,
}: PatientAdherenceDrawerProps) {
  useEffect(() => {
    if (!patientSummary) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [patientSummary, onClose])

  if (!patientSummary) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adherence-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
              {patientSummary.patientInitials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="adherence-drawer-title"
                  className="truncate text-lg font-bold text-navy-900"
                >
                  {patientSummary.patientName}
                </h2>
                <Badge tone={STATUS_TONE[patientSummary.status]} dot>
                  {patientSummary.status}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-navy-500">
                Smart Box #{patientSummary.boxId} · Demonstration Adherence Profile
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close patient adherence details"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Adherence Percentage Summary */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                  Eligible Adherence Rate
                </p>
                <p className="mt-1 text-3xl font-bold text-navy-900 tabular-nums">
                  {patientSummary.adherencePercent}%
                </p>
              </div>
              <p className="text-right text-xs text-navy-600 tabular-nums">
                <strong>{patientSummary.takenCount}</strong> taken /{' '}
                <strong>{patientSummary.eligibleScheduled}</strong> eligible
                <br />
                <span className="text-navy-400">
                  {patientSummary.excludedFuture} future doses excluded
                </span>
              </p>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] text-navy-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                Compartment-open logs indicate smart box access during scheduled
                windows; they do not confirm physical swallowing.
              </span>
            </div>
          </div>

          {/* Medicine-Wise Adherence */}
          <section aria-label="Medicine-wise adherence" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Medicine-Wise Adherence
            </h3>
            <ul className="space-y-2.5">
              {medicineBreakdown.map((med) => (
                <li
                  key={med.medicineId}
                  className="rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
                      <Pill className="h-4 w-4 text-emerald-600" />
                      {med.medicineName}{' '}
                      <span className="font-normal text-navy-500">
                        {med.strength}
                      </span>
                    </span>
                    <span className="text-sm font-bold text-navy-900 tabular-nums">
                      {med.adherencePercent}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        med.adherencePercent >= 90
                          ? 'bg-emerald-600'
                          : med.adherencePercent >= 80
                            ? 'bg-amber-500'
                            : 'bg-rose-500',
                      )}
                      style={{ width: `${med.adherencePercent}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-navy-500 tabular-nums">
                    {med.takenCount} taken · {med.missedCount} missed ·{' '}
                    {med.eligibleScheduled} eligible scheduled
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* Daily Activity Timeline (Last 7 Days) */}
          <section aria-label="Daily activity timeline" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              7-Day Activity Timeline
            </h3>
            <div className="grid grid-cols-7 gap-1.5">
              {dailyTimeline.map((day) => (
                <div
                  key={day.fullLabel}
                  className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/70 px-1.5 py-2.5 text-center"
                >
                  <span className="text-[11px] font-semibold text-navy-600">
                    {day.label}
                  </span>
                  <span className="mt-1 text-xs font-bold text-navy-900 tabular-nums">
                    {day.adherencePercent}%
                  </span>
                  <span className="mt-0.5 text-[10px] text-navy-500 tabular-nums">
                    {day.takenCount}/{day.eligibleCount}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Dose Events */}
          <section aria-label="Recent dose events" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Recent Recorded Dose Events
            </h3>
            <ul className="space-y-2">
              {recentEvents.map((event) => {
                const med = medicineMap.get(event.medicineId)
                return (
                  <li
                    key={event.id}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-navy-900">
                        {med?.name ?? 'Medicine'} {med?.strength ?? ''}
                      </span>
                      <Badge tone={OUTCOME_TONE[event.outcome]} dot>
                        {event.outcome}
                      </Badge>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-navy-500 tabular-nums">
                      <CalendarDays className="h-3 w-3" />
                      {formatShortMonthDay(event.dateIso)}
                      <Clock className="ml-1 h-3 w-3" />
                      {event.recordedAt} · {event.source}
                    </p>
                    <p className="mt-1 text-xs text-navy-600">{event.note}</p>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Missed-Dose History */}
          <section aria-label="Missed-dose history" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Missed-Dose History ({missedEvents.length})
            </h3>
            {missedEvents.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                No missed dose events in this 8-week demonstration window.
              </div>
            ) : (
              <ul className="space-y-2">
                {missedEvents.slice(0, 6).map((missed) => {
                  const med = medicineMap.get(missed.medicineId)
                  return (
                    <li
                      key={missed.id}
                      className="rounded-xl border border-rose-200/80 bg-rose-50/40 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-rose-800">
                          <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                          {med?.name ?? 'Medicine'} {med?.strength ?? ''}
                        </span>
                        <span className="font-medium text-rose-700 tabular-nums">
                          {formatShortMonthDay(missed.dateIso)} ·{' '}
                          {missed.recordedAt}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-navy-700">{missed.note}</p>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50/70 px-6 py-4">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </aside>
    </div>
  )
}
