import { useEffect } from 'react'
import { CheckCircle2, Clock, Pill, X } from 'lucide-react'
import type { PatientTodayDose } from '../../types/patientPortal'
import { Button } from '../ui/Button'

export interface ConfirmDoseModalProps {
  dose: PatientTodayDose | null
  onCancel: () => void
  onConfirm: (dose: PatientTodayDose) => void
}

export function ConfirmDoseModal({
  dose,
  onCancel,
  onConfirm,
}: ConfirmDoseModalProps) {
  useEffect(() => {
    if (!dose) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [dose, onCancel])

  if (!dose) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dose-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onCancel}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-(--shadow-popover)">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
              <Pill className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="confirm-dose-title"
                className="text-lg font-bold text-navy-900"
              >
                Confirm Dose Taken?
              </h2>
              <p className="mt-1 text-sm text-navy-600">
                Log{' '}
                <strong className="font-semibold text-navy-900">
                  {dose.medicineName} {dose.dosage}
                </strong>{' '}
                ({dose.doseAmount}) for your{' '}
                <span className="font-semibold tabular-nums">
                  {dose.scheduledTime}
                </span>{' '}
                window.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation"
            className="focus-ring rounded-xl p-1 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-navy-700 space-y-1.5">
          <p className="flex items-center gap-1.5 font-semibold text-navy-900">
            <Clock className="h-3.5 w-3.5 text-emerald-600" />
            {dose.compartment} · {dose.foodTiming}
          </p>
          <p>{dose.instructions}</p>
          <p className="pt-1 text-[11px] text-navy-500">
            Demonstration mode: This updates your local schedule view only.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="outline" size="lg" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="lg"
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
            onClick={() => onConfirm(dose)}
          >
            Yes, Mark as Taken
          </Button>
        </div>
      </div>
    </div>
  )
}
