import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { SmartPillBoxDevice } from '../../types/device'
import { Button } from '../ui/Button'

export interface DeleteDeviceDialogProps {
  device: SmartPillBoxDevice | null
  onCancel: () => void
  onConfirm: (device: SmartPillBoxDevice) => void
}

export function DeleteDeviceDialog({
  device,
  onCancel,
  onConfirm,
}: DeleteDeviceDialogProps) {
  useEffect(() => {
    if (!device) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [device, onCancel])

  if (!device) return null

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-device-title"
      aria-describedby="delete-device-description"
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
                id="delete-device-title"
                className="text-base font-bold text-navy-900"
              >
                Remove {device.deviceName}?
              </h2>
              <p
                id="delete-device-description"
                className="mt-1.5 text-sm leading-relaxed text-navy-600"
              >
                This removes demonstration device{' '}
                <span className="font-semibold text-navy-900">
                  {device.deviceId}
                </span>{' '}
                from your local frontend monitoring grid.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel removal"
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
            onClick={() => onConfirm(device)}
            className="border-rose-600 bg-rose-600 hover:border-rose-700 hover:bg-rose-700"
          >
            Remove Device
          </Button>
        </div>
      </div>
    </div>
  )
}
