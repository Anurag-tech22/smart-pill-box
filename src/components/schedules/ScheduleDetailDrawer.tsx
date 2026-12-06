import { useEffect } from 'react'
import {
  Bell,
  BellOff,
  CalendarClock,
  Check,
  Clock,
  Cpu,
  FileText,
  PauseCircle,
  Pencil,
  Pill,
  PlayCircle,
  Trash2,
  X,
} from 'lucide-react'
import { formatIsoDateShort } from '../../data/medicinesMockData'
import {
  formatDaysSummary,
  formatTime24To12,
} from '../../data/schedulesMockData'
import type { MedicineRecord } from '../../types/medicine'
import type { BadgeTone } from '../../types/navigation'
import type { PatientRecord } from '../../types/patient'
import type {
  DoseOutcome,
  MedicationScheduleRecord,
  ScheduleStatus,
} from '../../types/schedule'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export interface ScheduleDetailDrawerProps {
  schedule: MedicationScheduleRecord | null
  patient: PatientRecord | null
  medicine: MedicineRecord | null
  focusedDateIso?: string | null
  onClose: () => void
  onEdit: (schedule: MedicationScheduleRecord) => void
  onTogglePauseResume: (schedule: MedicationScheduleRecord) => void
  onMarkSlotTaken: (scheduleId: string, slotIndex: number) => void
  onDelete: (schedule: MedicationScheduleRecord) => void
}

const STATUS_TONE: Record<ScheduleStatus, BadgeTone> = {
  Active: 'emerald',
  Paused: 'amber',
  Completed: 'neutral',
}

const OUTCOME_TONE: Record<DoseOutcome, BadgeTone> = {
  Taken: 'emerald',
  Upcoming: 'navy',
  Missed: 'rose',
}

export function ScheduleDetailDrawer({
  schedule,
  patient,
  medicine,
  focusedDateIso,
  onClose,
  onEdit,
  onTogglePauseResume,
  onMarkSlotTaken,
  onDelete,
}: ScheduleDetailDrawerProps) {
  useEffect(() => {
    if (!schedule) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [schedule, onClose])

  if (!schedule) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-drawer-title"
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
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
              <CalendarClock className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="schedule-drawer-title"
                  className="truncate text-lg font-bold text-navy-900"
                >
                  {medicine?.name ?? 'Medication Schedule'}{' '}
                  {medicine?.strength ?? ''}
                </h2>
                <Badge tone={STATUS_TONE[schedule.status]} dot>
                  {schedule.status}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-navy-500">
                {schedule.frequency} · {schedule.doseAmount}
                {focusedDateIso
                  ? ` · Event on ${formatIsoDateShort(focusedDateIso)}`
                  : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close schedule details"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Patient & Medicine */}
          <section aria-label="Patient and medicine" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Patient & Prescription
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-[11px] font-semibold uppercase text-navy-400">
                  Patient
                </p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  {patient?.fullName ?? 'Unknown Patient'}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-navy-600">
                  <Cpu className="h-3.5 w-3.5 text-emerald-600" />
                  Box #{patient?.boxId ?? 'SPB'}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-[11px] font-semibold uppercase text-navy-400">
                  Medicine
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                  <Pill className="h-3.5 w-3.5 text-emerald-600" />
                  {medicine?.name ?? 'Unknown'} {medicine?.strength ?? ''}
                </p>
                <p className="mt-1 text-xs text-navy-600">
                  {medicine?.dosageForm ?? 'Dose'} · {medicine?.compartment ?? 'Slot'}
                </p>
              </div>
            </div>
          </section>

          {/* Routine Configuration */}
          <section aria-label="Schedule configuration" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Routine Configuration
            </h3>
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs">
              <div>
                <p className="font-semibold uppercase text-navy-400">Frequency</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {schedule.frequency}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">
                  Selected Days
                </p>
                <p className="mt-1 font-semibold text-navy-900">
                  {formatDaysSummary(schedule.daysOfWeek)}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">
                  Start Date
                </p>
                <p className="mt-1 font-semibold text-navy-900 tabular-nums">
                  {formatIsoDateShort(schedule.startDate)}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">End Date</p>
                <p className="mt-1 font-semibold text-navy-900 tabular-nums">
                  {formatIsoDateShort(schedule.endDate)}
                </p>
              </div>
              <div className="col-span-2 flex items-center gap-2 border-t border-slate-100 pt-2.5">
                {schedule.reminderEnabled ? (
                  <Badge tone="emerald" dot>
                    <Bell className="h-3 w-3" />
                    Reminders Enabled
                  </Badge>
                ) : (
                  <Badge tone="neutral" dot>
                    <BellOff className="h-3 w-3" />
                    Reminders Disabled
                  </Badge>
                )}
              </div>
            </div>
          </section>

          {/* Today's Dose Slots */}
          <section aria-label="Scheduled dose slots" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Scheduled Time Slots ({schedule.times.length})
            </h3>
            <ul className="space-y-2">
              {schedule.times.map((time24, index) => {
                const outcome = schedule.todayOutcomes[index] ?? 'Upcoming'
                return (
                  <li
                    key={`${schedule.id}-slot-${index}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <Clock
                        className="h-4 w-4 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-navy-900 tabular-nums">
                        {formatTime24To12(time24)}
                      </span>
                      <span className="text-xs text-navy-500">
                        · {schedule.doseAmount}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {schedule.status === 'Active' ? (
                        <Badge tone={OUTCOME_TONE[outcome]} dot>
                          {outcome}
                        </Badge>
                      ) : (
                        <Badge tone={STATUS_TONE[schedule.status]} dot>
                          {schedule.status}
                        </Badge>
                      )}

                      {schedule.status === 'Active' && outcome !== 'Taken' && (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Check className="h-3.5 w-3.5 text-emerald-600" />}
                          onClick={() => onMarkSlotTaken(schedule.id, index)}
                        >
                          Mark Taken
                        </Button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Special Instructions */}
          <section aria-label="Special instructions" className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Special Instructions
            </h3>
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4">
              <p className="flex items-start gap-2.5 text-sm leading-relaxed text-navy-900">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                {schedule.instructions}
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => onDelete(schedule)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            Delete
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {schedule.status !== 'Completed' && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={
                  schedule.status === 'Active' ? (
                    <PauseCircle className="h-4 w-4 text-amber-600" />
                  ) : (
                    <PlayCircle className="h-4 w-4 text-emerald-600" />
                  )
                }
                onClick={() => onTogglePauseResume(schedule)}
              >
                {schedule.status === 'Active' ? 'Pause' : 'Resume'}
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => onEdit(schedule)}
            >
              Edit Schedule
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}
