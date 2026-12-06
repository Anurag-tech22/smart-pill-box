import { useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  BatteryLow,
  CheckCircle2,
  Clock,
  Cpu,
  Info,
  Pencil,
  Pill,
  Power,
  RefreshCw,
  Trash2,
  UserMinus,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import {
  getDeviceHealthStatus,
  getDeviceWarnings,
} from '../../data/devicesMockData'
import type {
  CompartmentSensorStatus,
  DeviceActivityEventType,
  DeviceHealthStatus,
  SmartPillBoxDevice,
} from '../../types/device'
import type { BadgeTone } from '../../types/navigation'
import type { PatientRecord } from '../../types/patient'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export interface DeviceDetailDrawerProps {
  device: SmartPillBoxDevice | null
  patients: PatientRecord[]
  patientMap: Map<string, PatientRecord>
  onClose: () => void
  onEdit: (device: SmartPillBoxDevice) => void
  onRequestDelete: (device: SmartPillBoxDevice) => void
  onToggleConnection: (deviceId: string) => void
  onSimulateBattery: (deviceId: string, nextBattery: number) => void
  onAssignPatient: (deviceId: string, patientId: string | null) => void
  onSetCompartmentSensor: (
    deviceId: string,
    compartmentNumber: number,
    sensorStatus: CompartmentSensorStatus,
  ) => void
}

const HEALTH_TONE: Record<DeviceHealthStatus, BadgeTone> = {
  Normal: 'emerald',
  Warning: 'amber',
  Critical: 'rose',
}

const SENSOR_TONE: Record<CompartmentSensorStatus, BadgeTone> = {
  Closed: 'emerald',
  Open: 'amber',
  Unknown: 'rose',
}

const ACTIVITY_TONE: Record<DeviceActivityEventType, BadgeTone> = {
  'Device connected': 'emerald',
  'Synchronization completed': 'emerald',
  'Compartment opened': 'navy',
  'Battery warning': 'amber',
  'Device disconnected': 'rose',
}

export function DeviceDetailDrawer({
  device,
  patients,
  patientMap,
  onClose,
  onEdit,
  onRequestDelete,
  onToggleConnection,
  onSimulateBattery,
  onAssignPatient,
  onSetCompartmentSensor,
}: DeviceDetailDrawerProps) {
  const [selectedCompartmentNum, setSelectedCompartmentNum] =
    useState<number>(1)

  useEffect(() => {
    if (!device) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [device, onClose])

  if (!device) return null

  const assignedPatient = device.patientId
    ? (patientMap.get(device.patientId) ?? null)
    : null
  const warnings = getDeviceWarnings(device)
  const health = getDeviceHealthStatus(device)
  const activeCompartment =
    device.compartments.find(
      (c) => c.compartmentNumber === selectedCompartmentNum,
    ) ?? device.compartments[0]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="device-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
              <Cpu className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="device-drawer-title"
                  className="truncate text-lg font-bold text-navy-900"
                >
                  {device.deviceName}
                </h2>
                <Badge
                  tone={device.connectionStatus === 'Online' ? 'emerald' : 'rose'}
                  dot
                >
                  {device.connectionStatus}
                </Badge>
                <Badge tone={HEALTH_TONE[health]}>{health}</Badge>
              </div>
              <p className="mt-0.5 text-xs text-navy-500">
                ID: {device.deviceId} · Firmware {device.firmwareVersion} ·
                DEMONSTRATION DATA
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close device details"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Active Warnings */}
          {warnings.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Active Demonstration Device Warnings ({warnings.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {warnings.map((warning) => (
                  <Badge key={warning} tone="amber" dot>
                    {warning}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Device Information */}
          <section aria-label="Device information" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                Device Information
              </h3>
              <Badge tone="neutral">Demo Telemetry</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-xs sm:grid-cols-4">
              <div>
                <p className="font-semibold uppercase text-navy-400">Device ID</p>
                <p className="mt-1 font-bold text-navy-900">{device.deviceId}</p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Status</p>
                <p className="mt-1 font-bold text-navy-900">
                  {device.connectionStatus}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Battery</p>
                <p className="mt-1 flex items-center gap-1 font-bold text-navy-900 tabular-nums">
                  {device.batteryPercent < 25 ? (
                    <BatteryLow className="h-3.5 w-3.5 text-rose-600" />
                  ) : (
                    <BatteryCharging className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                  {device.batteryPercent}%
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Wi-Fi</p>
                <p className="mt-1 flex items-center gap-1 font-bold text-navy-900">
                  {device.wifiSignal === 'None' ? (
                    <WifiOff className="h-3.5 w-3.5 text-rose-600" />
                  ) : (
                    <Wifi className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                  {device.wifiSignal} ({device.wifiDbmLabel})
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Firmware</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {device.firmwareVersion}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase text-navy-400">Last Sync</p>
                <p
                  className={cn(
                    'mt-1 font-semibold tabular-nums',
                    device.syncOverdue ? 'text-amber-700' : 'text-navy-900',
                  )}
                >
                  {device.lastSync}
                </p>
              </div>
              <div className="col-span-2">
                <p className="font-semibold uppercase text-navy-400">Last Seen</p>
                <p className="mt-1 flex items-center gap-1.5 font-semibold text-navy-900 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-navy-400" />
                  {device.lastSeen}
                </p>
              </div>
            </div>

            {/* Patient Assignment & Local Demo Simulation Controls */}
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="drawer-assign-patient"
                  className="block text-xs font-semibold text-navy-800"
                >
                  Assigned Patient
                </label>
                <div className="flex items-center gap-2">
                  <select
                    id="drawer-assign-patient"
                    value={device.patientId ?? ''}
                    onChange={(e) =>
                      onAssignPatient(
                        device.id,
                        e.target.value ? e.target.value : null,
                      )
                    }
                    className="focus-ring h-9 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-navy-900"
                  >
                    <option value="">Unassigned</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.fullName}
                      </option>
                    ))}
                  </select>
                  {assignedPatient && (
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<UserMinus className="h-3.5 w-3.5" />}
                      onClick={() => onAssignPatient(device.id, null)}
                    >
                      Unassign
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-navy-800">
                  Local Demo Simulations (No Hardware)
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Power className="h-3.5 w-3.5 text-emerald-600" />}
                    onClick={() => onToggleConnection(device.id)}
                  >
                    Simulate{' '}
                    {device.connectionStatus === 'Online' ? 'Offline' : 'Online'}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      onSimulateBattery(
                        device.id,
                        Math.max(5, device.batteryPercent - 15),
                      )
                    }
                  >
                    -15% Battery
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<RefreshCw className="h-3.5 w-3.5 text-emerald-600" />}
                    onClick={() => onSimulateBattery(device.id, 95)}
                  >
                    Charge 95%
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* Seven-Compartment Pill Box Visual Representation */}
          <section
            aria-label="Seven-compartment pill box visualization"
            className="space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                7-Compartment Smart Pill Box
              </h3>
              <span className="text-[11px] font-medium text-navy-500">
                Click any compartment to inspect details
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
              {device.compartments.map((comp) => {
                const isSelected =
                  activeCompartment.compartmentNumber ===
                  comp.compartmentNumber
                return (
                  <button
                    key={comp.compartmentNumber}
                    type="button"
                    onClick={() =>
                      setSelectedCompartmentNum(comp.compartmentNumber)
                    }
                    aria-pressed={isSelected}
                    className={cn(
                      'focus-ring flex flex-col justify-between rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-500'
                        : comp.sensorStatus === 'Unknown'
                          ? 'border-rose-200 bg-rose-50/40 hover:border-rose-300'
                          : 'border-slate-200 bg-white hover:border-slate-300',
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-navy-900">
                        #{comp.compartmentNumber}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-2 w-2 rounded-full',
                          comp.sensorStatus === 'Closed'
                            ? 'bg-emerald-500'
                            : comp.sensorStatus === 'Open'
                              ? 'bg-amber-500'
                              : 'bg-rose-500',
                        )}
                      />
                    </div>

                    <p className="mt-2 line-clamp-2 min-h-[28px] text-[11px] font-semibold text-navy-800">
                      {comp.medicineName ?? 'Empty'}
                    </p>

                    <div className="mt-2 space-y-1 border-t border-slate-100 pt-1.5">
                      <p className="truncate text-[10px] text-navy-500 tabular-nums">
                        {comp.nextScheduledDose}
                      </p>
                      <Badge
                        tone={SENSOR_TONE[comp.sensorStatus]}
                        className="px-1.5 py-0 text-[10px]"
                      >
                        {comp.sensorStatus}
                      </Badge>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Selected Compartment Inspector */}
            {activeCompartment && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Pill className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <p className="text-sm font-bold text-navy-900">
                      Compartment #{activeCompartment.compartmentNumber}:{' '}
                      {activeCompartment.medicineName
                        ? `${activeCompartment.medicineName} ${activeCompartment.medicineStrength ?? ''}`
                        : 'No Medicine Assigned'}
                    </p>
                  </div>
                  <Badge tone={SENSOR_TONE[activeCompartment.sensorStatus]} dot>
                    Sensor: {activeCompartment.sensorStatus}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-navy-600">
                  <span>
                    Next scheduled dose:{' '}
                    <strong className="text-navy-900 tabular-nums">
                      {activeCompartment.nextScheduledDose}
                    </strong>
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-navy-500">
                      Demo sensor:
                    </span>
                    {(['Closed', 'Open', 'Unknown'] as const).map((state) => (
                      <button
                        key={state}
                        type="button"
                        onClick={() =>
                          onSetCompartmentSensor(
                            device.id,
                            activeCompartment.compartmentNumber,
                            state,
                          )
                        }
                        className={cn(
                          'focus-ring rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer',
                          activeCompartment.sensorStatus === state
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-100',
                        )}
                      >
                        {state}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-white px-3 py-2.5 text-[11px] text-navy-700">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>
                    <strong>Clinical Note:</strong> A compartment opening is not
                    proof that medicine was swallowed. Sensor states shown here
                    are demonstration values only.
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Device Activity (Demonstration Logs) */}
          <section aria-label="Device activity logs" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                Device Activity (Demonstration Logs)
              </h3>
              <Activity className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>

            {device.activityLogs.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-xs text-navy-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                No demonstration device events recorded yet.
              </div>
            ) : (
              <ul className="space-y-2">
                {device.activityLogs.map((log) => (
                  <li
                    key={log.id}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone={ACTIVITY_TONE[log.type]} dot>
                        {log.type}
                      </Badge>
                      <span className="text-[11px] font-medium text-navy-500 tabular-nums">
                        {log.timestamp}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-navy-700">{log.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => onRequestDelete(device)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            Remove Device
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => onEdit(device)}
            >
              Edit Device
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}
