import {
  AlertTriangle,
  BatteryCharging,
  BatteryLow,
  ChevronRight,
  Clock,
  Cpu,
  UserRound,
  Wifi,
  WifiOff,
} from 'lucide-react'
import {
  getDeviceHealthStatus,
  getDeviceWarnings,
} from '../../data/devicesMockData'
import type {
  DeviceHealthStatus,
  SmartPillBoxDevice,
} from '../../types/device'
import type { BadgeTone } from '../../types/navigation'
import type { PatientRecord } from '../../types/patient'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'

export interface DeviceOverviewCardProps {
  device: SmartPillBoxDevice
  patient: PatientRecord | null
  onSelect: (device: SmartPillBoxDevice) => void
}

const HEALTH_TONE: Record<DeviceHealthStatus, BadgeTone> = {
  Normal: 'emerald',
  Warning: 'amber',
  Critical: 'rose',
}

export function DeviceOverviewCard({
  device,
  patient,
  onSelect,
}: DeviceOverviewCardProps) {
  const warnings = getDeviceWarnings(device)
  const health = getDeviceHealthStatus(device)
  const isOnline = device.connectionStatus === 'Online'
  const isLowBattery = device.batteryPercent < 25

  return (
    <Card
      interactive
      padding="md"
      onClick={() => onSelect(device)}
      className={cn(
        'flex cursor-pointer flex-col justify-between',
        health === 'Critical' && 'border-rose-200/90',
        health === 'Warning' && 'border-amber-200/90',
      )}
    >
      <div>
        {/* Top Row: Device Identity & Connection / Health Badges */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                health === 'Critical'
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : health === 'Warning'
                    ? 'border-amber-200 bg-amber-50 text-amber-600'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-600',
              )}
            >
              <Cpu className="h-5 w-5" />
            </span>

            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-navy-900">
                {device.deviceName}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-navy-500">
                ID: <span className="font-semibold text-navy-700">{device.deviceId}</span>{' '}
                · FW {device.firmwareVersion}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <Badge tone={isOnline ? 'emerald' : 'rose'} dot>
              {device.connectionStatus}
            </Badge>
            <Badge tone={HEALTH_TONE[health]}>{health}</Badge>
          </div>
        </div>

        {/* Assigned Patient */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-navy-600">
            <UserRound className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Assigned Patient
          </span>
          <span className="truncate font-semibold text-navy-900">
            {patient ? patient.fullName : 'Unassigned'}
          </span>
        </div>

        {/* Telemetry Metrics */}
        <div className="mt-3.5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200/70 bg-white px-3 py-2">
            <div className="flex items-center justify-between text-navy-500">
              <span>Battery</span>
              {isLowBattery ? (
                <BatteryLow className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
              ) : (
                <BatteryCharging className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              )}
            </div>
            <p
              className={cn(
                'mt-1 text-sm font-bold tabular-nums',
                isLowBattery ? 'text-rose-600' : 'text-navy-900',
              )}
            >
              {device.batteryPercent}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-white px-3 py-2">
            <div className="flex items-center justify-between text-navy-500">
              <span>Wi-Fi</span>
              {device.wifiSignal === 'None' ? (
                <WifiOff className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
              ) : (
                <Wifi
                  className={cn(
                    'h-3.5 w-3.5',
                    device.wifiSignal === 'Weak'
                      ? 'text-amber-600'
                      : 'text-emerald-600',
                  )}
                  aria-hidden="true"
                />
              )}
            </div>
            <p className="mt-1 truncate text-xs font-bold text-navy-900">
              {device.wifiSignal}{' '}
              <span className="font-normal text-navy-500 tabular-nums">
                ({device.wifiDbmLabel})
              </span>
            </p>
          </div>
        </div>

        {/* Active Warning Indicators */}
        {warnings.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {warnings.map((warning) => (
              <span
                key={warning}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800"
              >
                <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600" />
                {warning}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Last Seen & Inspect Trigger */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-navy-500 tabular-nums">
          <Clock className="h-3.5 w-3.5 text-navy-400" aria-hidden="true" />
          Seen: {device.lastSeen}
        </span>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onSelect(device)
          }}
          className="focus-ring inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
        >
          Inspect
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </Card>
  )
}
