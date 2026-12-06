import { useEffect } from 'react'
import {
  BellRing,
  CheckCircle2,
  Clock,
  Cpu,
  Mail,
  MailOpen,
  Pill,
  RotateCcw,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import type { AlertRecord, AlertSeverity } from '../../types/alert'
import type { MedicineRecord } from '../../types/medicine'
import type { BadgeTone } from '../../types/navigation'
import type { PatientRecord } from '../../types/patient'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export interface AlertDetailDrawerProps {
  alert: AlertRecord | null
  patient: PatientRecord | null
  medicine: MedicineRecord | null
  onClose: () => void
  onToggleRead: (alertId: string) => void
  onToggleResolved: (alertId: string) => void
  onDelete: (alert: AlertRecord) => void
}

const SEVERITY_TONE: Record<AlertSeverity, BadgeTone> = {
  Critical: 'rose',
  High: 'amber',
  Medium: 'navy',
  Low: 'neutral',
}

export function AlertDetailDrawer({
  alert,
  patient,
  medicine,
  onClose,
  onToggleRead,
  onToggleResolved,
  onDelete,
}: AlertDetailDrawerProps) {
  useEffect(() => {
    if (!alert) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [alert, onClose])

  if (!alert) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="alert-drawer-title"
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
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={SEVERITY_TONE[alert.severity]} dot>
                {alert.severity}
              </Badge>
              <Badge tone="neutral">{alert.category}</Badge>
              <Badge tone={alert.isResolved ? 'emerald' : 'amber'} dot>
                {alert.isResolved ? 'Resolved' : 'Active'}
              </Badge>
              <Badge tone={alert.isRead ? 'neutral' : 'emerald'}>
                {alert.isRead ? 'Read' : 'Unread'}
              </Badge>
            </div>
            <h2
              id="alert-drawer-title"
              className="text-lg font-bold text-navy-900"
            >
              {alert.title}
            </h2>
            <p className="flex items-center gap-1.5 text-xs text-navy-500 tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {alert.dateLabel} · {alert.timeLabel}
              {alert.deviceId && (
                <>
                  <span>·</span>
                  <Cpu className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Box #{alert.deviceId}</span>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close alert details"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <section aria-label="Alert event summary" className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Event Description
            </h3>
            <p className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-navy-800">
              {alert.description}
            </p>
          </section>

          {patient && (
            <section aria-label="Affected patient" className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                Patient Context
              </h3>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                    {patient.initials}
                  </span>
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                      <UserRound className="h-3.5 w-3.5 text-emerald-600" />
                      {patient.fullName}
                    </p>
                    <p className="text-xs text-navy-500 tabular-nums">
                      {patient.contactNumber} · Emergency: {patient.emergencyContact}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {medicine && (
            <section aria-label="Medication context" className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                Medication Context
              </h3>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <Pill className="h-4 w-4 text-emerald-600" />
                  {medicine.name} {medicine.strength} ({medicine.dosageForm})
                </p>
                <p className="mt-1 text-xs text-navy-600">
                  {medicine.instructions}
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-navy-500">
                  Compartment: {medicine.compartment} · Frequency:{' '}
                  {medicine.frequency}
                </p>
              </div>
            </section>
          )}

          <section aria-label="Recommended caregiver step" className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              Recommended Caregiver Action
            </h3>
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 text-sm text-navy-900">
              <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p>{alert.recommendedAction}</p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => onDelete(alert)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            Delete
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={
                alert.isRead ? (
                  <Mail className="h-3.5 w-3.5" />
                ) : (
                  <MailOpen className="h-3.5 w-3.5 text-emerald-600" />
                )
              }
              onClick={() => onToggleRead(alert.id)}
            >
              {alert.isRead ? 'Mark Unread' : 'Mark Read'}
            </Button>

            <Button
              variant="primary"
              size="sm"
              leftIcon={
                alert.isResolved ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )
              }
              onClick={() => onToggleResolved(alert.id)}
            >
              {alert.isResolved ? 'Reopen Alert' : 'Resolve Alert'}
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}
