import { useEffect } from 'react'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  PauseCircle,
  Pencil,
  Phone,
  Pill,
  PlayCircle,
  Trash2,
  X,
} from 'lucide-react'
import { formatIsoDateShort } from '../../data/medicinesMockData'
import type { MedicineRecord, MedicineStatus } from '../../types/medicine'
import type { BadgeTone } from '../../types/navigation'
import type { PatientRecord } from '../../types/patient'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export interface MedicineDetailDrawerProps {
  medicine: MedicineRecord | null
  patient: PatientRecord | null
  onClose: () => void
  onEdit: (medicine: MedicineRecord) => void
  onTogglePauseResume: (medicine: MedicineRecord) => void
  onDelete: (medicine: MedicineRecord) => void
}

const STATUS_TONE: Record<MedicineStatus, BadgeTone> = {
  Active: 'emerald',
  Paused: 'amber',
  Completed: 'neutral',
}

const ACTIVITY_TONE: Record<
  'Taken' | 'Upcoming' | 'Missed' | 'Skipped',
  BadgeTone
> = {
  Taken: 'emerald',
  Upcoming: 'amber',
  Missed: 'rose',
  Skipped: 'neutral',
}

export function MedicineDetailDrawer({
  medicine,
  patient,
  onClose,
  onEdit,
  onTogglePauseResume,
  onDelete,
}: MedicineDetailDrawerProps) {
  useEffect(() => {
    if (!medicine) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [medicine, onClose])

  if (!medicine) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="medicine-drawer-title"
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
              <Pill className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="medicine-drawer-title"
                  className="truncate text-lg font-bold text-navy-900"
                >
                  {medicine.name} {medicine.strength}
                </h2>
                <Badge tone={STATUS_TONE[medicine.status]} dot>
                  {medicine.status}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-navy-500">
                {medicine.category} · {medicine.dosageForm} · {medicine.doseAmount}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close medicine details"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {medicine.status === 'Paused' && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Requires Attention (Paused)</p>
                <p className="mt-0.5 text-amber-800">
                  {medicine.attentionReason ??
                    'This prescription is currently paused and awaits caregiver review.'}
                </p>
              </div>
            </div>
          )}

          {/* Medicine Information */}
          <section aria-label="Medicine information" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Medicine Information
            </h3>
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="font-semibold uppercase text-navy-400">Category</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {medicine.category}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Strength</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {medicine.strength}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Form</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {medicine.dosageForm}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Dose</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {medicine.doseAmount}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Compartment</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {medicine.compartment}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Status</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {medicine.status}
                </p>
              </div>
            </div>
          </section>

          {/* Assigned Patient */}
          <section aria-label="Assigned patient" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Assigned Patient
            </h3>
            {patient ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                    {patient.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {patient.fullName}
                    </p>
                    <p className="text-xs text-navy-500">
                      {patient.age} yrs · {patient.gender} ·{' '}
                      <span className="tabular-nums">{patient.contactNumber}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">
                    <Cpu className="h-3 w-3 text-emerald-600" />
                    #{patient.boxId}
                  </Badge>
                  <Badge
                    tone={
                      patient.status === 'Active'
                        ? 'emerald'
                        : patient.status === 'Needs Attention'
                          ? 'amber'
                          : 'neutral'
                    }
                    dot
                  >
                    {patient.status}
                  </Badge>
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-navy-500">
                Patient record not found in local directory.
              </p>
            )}
          </section>

          {/* Dosage Instructions */}
          <section aria-label="Dosage instructions" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Dosage Instructions
            </h3>
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4">
              <p className="flex items-start gap-2.5 text-sm leading-relaxed font-medium text-navy-900">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                {medicine.instructions}
              </p>
              {medicine.notes && (
                <p className="mt-2 border-t border-emerald-200/60 pt-2 text-xs text-navy-600">
                  <span className="font-semibold text-navy-800">Notes: </span>
                  {medicine.notes}
                </p>
              )}
            </div>
          </section>

          {/* Schedule Summary */}
          <section aria-label="Schedule summary" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Schedule Summary
            </h3>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-navy-900">
                  <CalendarClock className="h-4 w-4 text-emerald-600" />
                  {medicine.frequency}
                </span>
                <span className="text-navy-500 tabular-nums">
                  {formatIsoDateShort(medicine.startDate)} –{' '}
                  {formatIsoDateShort(medicine.endDate)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {medicine.scheduleSlots.map((slot) => (
                  <span
                    key={slot}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-800 tabular-nums"
                  >
                    <Clock className="h-3.5 w-3.5 text-emerald-600" />
                    {slot}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Recent Medication Activity */}
          <section aria-label="Recent medication activity" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Recent Medication Activity
            </h3>
            {medicine.recentActivity.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-navy-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                No logged events for this prescription yet.
              </div>
            ) : (
              <ul className="space-y-2">
                {medicine.recentActivity.map((event) => (
                  <li
                    key={event.id}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-navy-900 tabular-nums">
                        {event.dateLabel} · {event.scheduledTime}
                      </span>
                      <Badge tone={ACTIVITY_TONE[event.status]} dot>
                        {event.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-navy-600">{event.note}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {patient && (
            <div className="flex items-center gap-2 text-xs text-navy-500">
              <Phone className="h-3.5 w-3.5 text-navy-400" />
              <span>Emergency contact: {patient.emergencyContact}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => onDelete(medicine)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            Delete
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {medicine.status !== 'Completed' && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={
                  medicine.status === 'Active' ? (
                    <PauseCircle className="h-4 w-4 text-amber-600" />
                  ) : (
                    <PlayCircle className="h-4 w-4 text-emerald-600" />
                  )
                }
                onClick={() => onTogglePauseResume(medicine)}
              >
                {medicine.status === 'Active' ? 'Pause' : 'Resume'}
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => onEdit(medicine)}
            >
              Edit Medicine
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}
