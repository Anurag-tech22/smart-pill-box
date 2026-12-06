import { useEffect } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Pill,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react'
import type { PatientRecord, PatientStatus } from '../../types/patient'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export interface PatientDetailDrawerProps {
  patient: PatientRecord | null
  onClose: () => void
  onEdit: (patient: PatientRecord) => void
  onDelete: (patient: PatientRecord) => void
}

const STATUS_TONE: Record<PatientStatus, BadgeTone> = {
  Active: 'emerald',
  'Needs Attention': 'amber',
  Inactive: 'neutral',
}

const DOSE_STATUS_TONE: Record<'Taken' | 'Upcoming' | 'Missed', BadgeTone> = {
  Taken: 'emerald',
  Upcoming: 'amber',
  Missed: 'rose',
}

export function PatientDetailDrawer({
  patient,
  onClose,
  onEdit,
  onDelete,
}: PatientDetailDrawerProps) {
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
      aria-labelledby="patient-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
              {patient.initials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="patient-drawer-title"
                  className="truncate text-lg font-bold text-navy-900"
                >
                  {patient.fullName}
                </h2>
                <Badge tone={STATUS_TONE[patient.status]} dot>
                  {patient.status}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-navy-500">
                {patient.age} yrs · {patient.gender} · Smart Box #{patient.boxId}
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

        {/* Drawer Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Adherence summary */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                  Medication Adherence
                </p>
                <p className="mt-1 text-3xl font-bold text-navy-900 tabular-nums">
                  {patient.adherenceRate}%
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800">
                <Cpu className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Box #{patient.boxId}
              </div>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  patient.adherenceRate >= 90
                    ? 'bg-emerald-600'
                    : patient.adherenceRate >= 80
                      ? 'bg-amber-500'
                      : 'bg-rose-500',
                )}
                style={{ width: `${patient.adherenceRate}%` }}
              />
            </div>
          </div>

          {/* Personal information */}
          <section aria-label="Personal information" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[11px] font-semibold uppercase text-navy-400">
                    Contact Number
                  </p>
                  <p className="font-medium text-navy-900 tabular-nums">
                    {patient.contactNumber}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase text-navy-400">
                    Email
                  </p>
                  <p className="truncate font-medium text-navy-900">
                    {patient.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[11px] font-semibold uppercase text-navy-400">
                    Address
                  </p>
                  <p className="font-medium text-navy-900">{patient.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:col-span-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="text-[11px] font-semibold uppercase text-navy-400">
                    Emergency Contact
                  </p>
                  <p className="font-medium text-navy-900">
                    {patient.emergencyContact}
                  </p>
                </div>
              </div>
            </div>

            {patient.notes && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-navy-700">
                <span className="font-semibold text-navy-900">Notes: </span>
                {patient.notes}
              </div>
            )}
          </section>

          {/* Assigned Medicines */}
          <section aria-label="Assigned medicines" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                Assigned Medicines ({patient.assignedMedicines.length})
              </h3>
            </div>

            {patient.assignedMedicines.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-xs text-navy-500">
                No medicines assigned to this profile yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {patient.assignedMedicines.map((med) => (
                  <li
                    key={med.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Pill className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {med.name}{' '}
                          <span className="font-normal text-navy-600">
                            {med.dosage}
                          </span>
                        </p>
                        <p className="text-xs text-navy-500">{med.schedule}</p>
                      </div>
                    </div>
                    <Badge tone="neutral">{med.compartment}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Today's Medication Activity */}
          <section aria-label="Today's medication activity" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Today&apos;s Medication Activity
            </h3>

            {patient.todayActivity.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-xs text-navy-500">
                No scheduled dose activity recorded for today.
              </p>
            ) : (
              <ul className="space-y-2">
                {patient.todayActivity.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-navy-900">
                        {item.medicineName}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-navy-500 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-navy-400" />
                        {item.scheduledTime} · {item.updatedAt}
                      </p>
                    </div>
                    <Badge tone={DOSE_STATUS_TONE[item.status]} dot>
                      {item.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Recent Missed Doses */}
          <section aria-label="Recent missed doses" className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Recent Missed Doses
            </h3>

            {patient.recentMissedDoses.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                No recent missed doses recorded for this patient.
              </div>
            ) : (
              <ul className="space-y-2">
                {patient.recentMissedDoses.map((missed) => (
                  <li
                    key={missed.id}
                    className="rounded-xl border border-rose-200/80 bg-rose-50/40 px-3.5 py-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                        {missed.medicineName}
                      </span>
                      <span className="text-[11px] font-medium text-rose-700 tabular-nums">
                        {missed.dateLabel} · {missed.scheduledTime}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-navy-700">{missed.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Drawer Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => onDelete(patient)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            Delete Patient
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => onEdit(patient)}
            >
              Edit Patient
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}
