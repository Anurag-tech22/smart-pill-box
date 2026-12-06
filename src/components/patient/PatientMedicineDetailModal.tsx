import { useEffect } from 'react'
import {
  AlertCircle,
  CalendarClock,
  Clock,
  Info,
  Pill,
  Utensils,
  X,
} from 'lucide-react'
import type { PatientMedicineGuide } from '../../types/patientPortal'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export interface PatientMedicineDetailModalProps {
  guide: PatientMedicineGuide | null
  onClose: () => void
}

export function PatientMedicineDetailModal({
  guide,
  onClose,
}: PatientMedicineDetailModalProps) {
  useEffect(() => {
    if (!guide) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [guide, onClose])

  if (!guide) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-med-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-(--shadow-popover)">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
              <Pill className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="patient-med-detail-title"
                  className="text-xl font-bold text-navy-900"
                >
                  {guide.medicineName} {guide.strength}
                </h2>
                <Badge tone="emerald">{guide.category}</Badge>
              </div>
              <p className="mt-0.5 text-sm text-navy-600">
                {guide.dosageForm} · {guide.doseAmount} · {guide.compartment}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close medicine guide"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Details */}
        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
              What This Medicine Is For
            </p>
            <p className="mt-1 text-sm leading-relaxed text-navy-900">
              {guide.purpose}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
              <Utensils className="h-4 w-4 text-emerald-600" />
              Food & Intake Guidance ({guide.foodTiming})
            </p>
            <p className="text-sm font-medium text-navy-900">
              {guide.instructions}
            </p>
            <p className="text-xs text-navy-700">{guide.foodDetails}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-500">
              <CalendarClock className="h-4 w-4 text-emerald-600" />
              Schedule ({guide.frequency})
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {guide.scheduledTimes.map((time) => (
                <span
                  key={time}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900 tabular-nums"
                >
                  <Clock className="h-3.5 w-3.5 text-emerald-600" />
                  {time}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              Important Precautions
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-navy-800">
              {guide.precautions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-navy-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{guide.notes}</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
          <Button variant="primary" size="lg" onClick={onClose}>
            Done Reading
          </Button>
        </div>
      </div>
    </div>
  )
}
