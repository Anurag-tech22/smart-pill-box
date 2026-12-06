import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { MedicineRecord } from '../../types/medicine'
import { Button } from '../ui/Button'

export interface DeleteMedicineDialogProps {
  medicine: MedicineRecord | null
  patientName?: string
  onCancel: () => void
  onConfirm: (medicine: MedicineRecord) => void
}

export function DeleteMedicineDialog({
  medicine,
  patientName,
  onCancel,
  onConfirm,
}: DeleteMedicineDialogProps) {
  useEffect(() => {
    if (!medicine) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [medicine, onCancel])

  if (!medicine) return null

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-medicine-title"
      aria-describedby="delete-medicine-description"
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
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="delete-medicine-title"
                className="text-base font-bold text-navy-900"
              >
                Delete {medicine.name} ({medicine.strength})?
              </h2>
              <p
                id="delete-medicine-description"
                className="mt-1.5 text-sm leading-relaxed text-navy-600"
              >
                This removes{' '}
                <span className="font-semibold text-navy-900">
                  {medicine.name}
                </span>
                {patientName ? ` assigned to ${patientName}` : ''} from the local
                medicine directory.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel deletion"
            className="focus-ring rounded-xl p-1 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onConfirm(medicine)}
            className="border-rose-600 bg-rose-600 hover:border-rose-700 hover:bg-rose-700"
          >
            Delete Medicine
          </Button>
        </div>
      </div>
    </div>
  )
}
