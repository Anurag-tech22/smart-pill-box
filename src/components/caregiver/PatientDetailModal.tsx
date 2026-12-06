import { useEffect } from 'react'
import { BellRing, CheckCircle2, Cpu, Filter, Pill, X } from 'lucide-react'
import type {
  PatientCareStatus,
  PatientOverviewRecord,
} from '../../types/caregiver'
import type { BadgeTone } from '../../types/navigation'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export interface PatientDetailModalProps {
  patient: PatientOverviewRecord | null
  reminderSent: boolean
  isActivityFiltered: boolean
  onClose: () => void
  onFilterActivity: (patientId: string) => void
  onSendReminder: (patientId: string) => void
}

const STATUS_TONE: Record<PatientCareStatus, BadgeTone> = {
  'On Track': 'emerald',
  'Needs Attention': 'amber',
  'Missed Today': 'rose',
}

export function PatientDetailModal({
  patient,
  reminderSent,
  isActivityFiltered,
  onClose,
  onFilterActivity,
  onSendReminder,
}: PatientDetailModalProps) {
  useEffect(() => {
    if (!patient) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [patient, onClose])

  if (!patient) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-(--shadow-popover)">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
              {patient.initials}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="patient-modal-title"
                  className="text-lg font-bold text-navy-900"
                >
                  {patient.name}
                </h2>
                <Badge tone={STATUS_TONE[patient.status]} dot>
                  {patient.status}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-navy-500">
                Age {patient.age} · {patient.primaryCondition}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close patient details"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-navy-500">
              Adherence
            </p>
            <p className="mt-1 text-lg font-bold text-navy-900 tabular-nums">
              {patient.adherenceRate}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-navy-500">
              Medicines
            </p>
            <p className="mt-1 text-lg font-bold text-navy-900 tabular-nums">
              {patient.medicineCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-navy-500">
              Device
            </p>
            <p className="mt-1 flex items-center gap-1 text-sm font-bold text-emerald-700">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              {patient.boxId}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Caregiver Note
            </p>
            <p className="mt-1 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-sm text-navy-700">
              {patient.caregiverNote}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Active Regimen ({patient.medicines.length})
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {patient.medicines.map((med) => (
                <li
                  key={med}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-800"
                >
                  <Pill className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  {med}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Filter className="h-3.5 w-3.5" />}
            onClick={() => {
              onFilterActivity(patient.id)
              onClose()
            }}
          >
            {isActivityFiltered ? 'Filtered in Activity' : "Filter Today's Activity"}
          </Button>
          <Button
            variant={reminderSent ? 'secondary' : 'primary'}
            size="sm"
            leftIcon={
              reminderSent ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <BellRing className="h-3.5 w-3.5" />
              )
            }
            onClick={() => onSendReminder(patient.id)}
          >
            {reminderSent ? 'Reminder Logged' : 'Log Reminder'}
          </Button>
        </div>
      </div>
    </div>
  )
}
