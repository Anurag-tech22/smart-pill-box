import { useEffect, useState, type FormEvent } from 'react'
import { Info, X } from 'lucide-react'
import type {
  DeviceConnectionStatus,
  DeviceFormValues,
  SmartPillBoxDevice,
  WifiSignalStrength,
} from '../../types/device'
import type { PatientRecord } from '../../types/patient'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'

export interface DeviceFormModalProps {
  isOpen: boolean
  mode: 'add' | 'edit'
  patients: PatientRecord[]
  existingDeviceIds: string[]
  initialDevice?: SmartPillBoxDevice | null
  onClose: () => void
  onSubmit: (values: DeviceFormValues) => void
}

type FormErrors = Partial<Record<keyof DeviceFormValues, string>>

function buildInitialValues(
  mode: 'add' | 'edit',
  existingDeviceIds: string[],
  device?: SmartPillBoxDevice | null,
): DeviceFormValues {
  if (mode === 'edit' && device) {
    return {
      deviceId: device.deviceId,
      deviceName: device.deviceName,
      patientId: device.patientId ?? '',
      firmwareVersion: device.firmwareVersion,
      connectionStatus: device.connectionStatus,
      batteryPercent: String(device.batteryPercent),
      wifiSignal: device.wifiSignal,
    }
  }

  let nextIdx = existingDeviceIds.length + 1
  while (
    existingDeviceIds.includes(
      `SPB-${String(nextIdx).padStart(2, '0')}`.toUpperCase(),
    )
  ) {
    nextIdx += 1
  }

  return {
    deviceId: `SPB-${String(nextIdx).padStart(2, '0')}`,
    deviceName: '',
    patientId: '',
    firmwareVersion: 'v2.4.1',
    connectionStatus: 'Online',
    batteryPercent: '92',
    wifiSignal: 'Strong',
  }
}

function validateDeviceForm(
  values: DeviceFormValues,
  mode: 'add' | 'edit',
  existingDeviceIds: string[],
  currentDeviceId?: string,
): FormErrors {
  const errors: FormErrors = {}
  const normalizedId = values.deviceId.trim().toUpperCase()

  if (normalizedId.length < 3) {
    errors.deviceId = 'Enter a valid device ID (e.g., SPB-14).'
  } else if (
    mode === 'add' &&
    existingDeviceIds.some((id) => id.toUpperCase() === normalizedId)
  ) {
    errors.deviceId = 'This device ID already exists in the demonstration list.'
  } else if (
    mode === 'edit' &&
    currentDeviceId &&
    normalizedId !== currentDeviceId.toUpperCase() &&
    existingDeviceIds.some((id) => id.toUpperCase() === normalizedId)
  ) {
    errors.deviceId = 'Another device already uses this device ID.'
  }

  if (values.deviceName.trim().length < 3) {
    errors.deviceName = 'Enter a descriptive device name (at least 3 characters).'
  }

  if (!values.firmwareVersion.trim()) {
    errors.firmwareVersion = 'Enter a firmware version (e.g., v2.4.1).'
  }

  const battery = Number(values.batteryPercent)
  if (
    !values.batteryPercent.trim() ||
    !Number.isFinite(battery) ||
    battery < 0 ||
    battery > 100
  ) {
    errors.batteryPercent = 'Battery level must be between 0 and 100.'
  }

  return errors
}

export function DeviceFormModal({
  isOpen,
  mode,
  patients,
  existingDeviceIds,
  initialDevice,
  onClose,
  onSubmit,
}: DeviceFormModalProps) {
  const [values, setValues] = useState<DeviceFormValues>(() =>
    buildInitialValues(mode, existingDeviceIds, initialDevice),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const updateField = <K extends keyof DeviceFormValues>(
    field: K,
    value: DeviceFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateDeviceForm(
      values,
      mode,
      existingDeviceIds,
      initialDevice?.deviceId,
    )
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit(values)
  }

  const inputClass = (hasError: boolean) =>
    cn(
      'focus-ring mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm text-navy-900 placeholder:text-navy-400 transition-colors',
      hasError
        ? 'border-rose-400 focus:border-rose-500'
        : 'border-slate-200 focus:border-emerald-500',
    )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="device-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-(--shadow-popover)">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2
              id="device-form-title"
              className="text-lg font-bold text-navy-900"
            >
              {mode === 'add' ? 'Add Demonstration Device' : 'Edit Device Information'}
            </h2>
            <p className="mt-0.5 text-xs text-navy-500">
              Local frontend simulation only — does not connect to physical hardware.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close device form"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/40 px-3.5 py-2.5 text-[11px] text-navy-700">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>
            DEMONSTRATION DATA ONLY: Adding or editing a device updates local
            React state without provisioning real hardware.
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="device-id-input"
                className="block text-xs font-semibold text-navy-800"
              >
                Device ID <span className="text-rose-500">*</span>
              </label>
              <input
                id="device-id-input"
                type="text"
                value={values.deviceId}
                onChange={(e) => updateField('deviceId', e.target.value)}
                placeholder="e.g., SPB-14"
                aria-invalid={Boolean(errors.deviceId)}
                className={inputClass(Boolean(errors.deviceId))}
              />
              {errors.deviceId && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.deviceId}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="device-firmware"
                className="block text-xs font-semibold text-navy-800"
              >
                Firmware Version <span className="text-rose-500">*</span>
              </label>
              <input
                id="device-firmware"
                type="text"
                value={values.firmwareVersion}
                onChange={(e) => updateField('firmwareVersion', e.target.value)}
                placeholder="e.g., v2.4.1"
                aria-invalid={Boolean(errors.firmwareVersion)}
                className={inputClass(Boolean(errors.firmwareVersion))}
              />
              {errors.firmwareVersion && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.firmwareVersion}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="device-name-input"
                className="block text-xs font-semibold text-navy-800"
              >
                Device Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="device-name-input"
                type="text"
                value={values.deviceName}
                onChange={(e) => updateField('deviceName', e.target.value)}
                placeholder="e.g., Harold's Living Room Box"
                aria-invalid={Boolean(errors.deviceName)}
                className={inputClass(Boolean(errors.deviceName))}
              />
              {errors.deviceName && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.deviceName}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="device-patient-select"
                className="block text-xs font-semibold text-navy-800"
              >
                Assign Patient
              </label>
              <select
                id="device-patient-select"
                value={values.patientId}
                onChange={(e) => updateField('patientId', e.target.value)}
                className={inputClass(false)}
              >
                <option value="">Unassigned (Clinic Spare)</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="device-connection-select"
                className="block text-xs font-semibold text-navy-800"
              >
                Demo Connection State
              </label>
              <select
                id="device-connection-select"
                value={values.connectionStatus}
                onChange={(e) =>
                  updateField(
                    'connectionStatus',
                    e.target.value as DeviceConnectionStatus,
                  )
                }
                className={inputClass(false)}
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="device-wifi-select"
                className="block text-xs font-semibold text-navy-800"
              >
                Demo Wi-Fi Signal
              </label>
              <select
                id="device-wifi-select"
                value={values.wifiSignal}
                onChange={(e) =>
                  updateField(
                    'wifiSignal',
                    e.target.value as WifiSignalStrength,
                  )
                }
                className={inputClass(false)}
              >
                <option value="Strong">Strong (-52 dBm)</option>
                <option value="Good">Good (-63 dBm)</option>
                <option value="Weak">Weak (-84 dBm)</option>
                <option value="None">None (No signal)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="device-battery-input"
                className="block text-xs font-semibold text-navy-800"
              >
                Demo Battery Level (%) <span className="text-rose-500">*</span>
              </label>
              <input
                id="device-battery-input"
                type="number"
                min={0}
                max={100}
                value={values.batteryPercent}
                onChange={(e) => updateField('batteryPercent', e.target.value)}
                aria-invalid={Boolean(errors.batteryPercent)}
                className={inputClass(Boolean(errors.batteryPercent))}
              />
              {errors.batteryPercent && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.batteryPercent}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="outline" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              {mode === 'add' ? 'Add Device' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
