import {
  AlertOctagon,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
} from 'lucide-react'
import type { AlertSeverity, MissedDoseAlert } from '../../types/caregiver'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardHeader } from '../ui/Card'

export interface MissedAlertsPanelProps {
  alerts: MissedDoseAlert[]
  acknowledgedIds: string[]
  onAcknowledge: (alertId: string) => void
  onSelectPatient: (patientId: string) => void
}

const SEVERITY_CONFIG: Record<
  AlertSeverity,
  {
    tone: BadgeTone
    borderClass: string
    iconClass: string
    Icon: typeof AlertOctagon
  }
> = {
  Critical: {
    tone: 'rose',
    borderClass: 'border-l-4 border-l-rose-500',
    iconClass: 'bg-rose-50 text-rose-600 border-rose-200',
    Icon: AlertOctagon,
  },
  High: {
    tone: 'amber',
    borderClass: 'border-l-4 border-l-amber-500',
    iconClass: 'bg-amber-50 text-amber-600 border-amber-200',
    Icon: AlertTriangle,
  },
  Moderate: {
    tone: 'neutral',
    borderClass: 'border-l-4 border-l-slate-400',
    iconClass: 'bg-slate-100 text-navy-700 border-slate-200',
    Icon: BellRing,
  },
}

export function MissedAlertsPanel({
  alerts,
  acknowledgedIds,
  onAcknowledge,
  onSelectPatient,
}: MissedAlertsPanelProps) {
  const unacknowledgedCount = alerts.filter(
    (alert) => !acknowledgedIds.includes(alert.id),
  ).length

  return (
    <Card padding="md" className="flex flex-col">
      <CardHeader
        title="Missed-Dose Alerts"
        description="Overdue compartment windows needing caregiver follow-up"
        action={
          <Badge tone={unacknowledgedCount > 0 ? 'rose' : 'emerald'} dot>
            {unacknowledgedCount > 0
              ? `${unacknowledgedCount} pending`
              : 'All reviewed'}
          </Badge>
        }
      />

      {alerts.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" aria-hidden="true" />
          <p className="mt-2.5 text-sm font-semibold text-navy-900">
            No missed-dose alerts
          </p>
          <p className="mt-1 text-xs text-navy-500">
            No overdue medication windows are recorded for the selected date.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3" aria-label="Missed-dose alert list">
          {alerts.map((alert) => {
            const isAcknowledged = acknowledgedIds.includes(alert.id)
            const severity = SEVERITY_CONFIG[alert.severity]
            const SeverityIcon = severity.Icon

            return (
              <li
                key={alert.id}
                className={cn(
                  'rounded-xl border border-slate-200 bg-white p-3.5 transition-colors',
                  isAcknowledged
                    ? 'border-l-4 border-l-emerald-500 bg-emerald-50/20'
                    : severity.borderClass,
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                        isAcknowledged
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                          : severity.iconClass,
                      )}
                    >
                      {isAcknowledged ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <SeverityIcon className="h-4 w-4" />
                      )}
                    </span>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectPatient(alert.patientId)}
                          className="focus-ring rounded text-left text-sm font-semibold text-navy-900 hover:text-emerald-700 cursor-pointer"
                        >
                          {alert.patientName}
                        </button>
                        <Badge
                          tone={isAcknowledged ? 'emerald' : severity.tone}
                          dot
                        >
                          {isAcknowledged ? 'Acknowledged' : alert.severity}
                        </Badge>
                      </div>

                      <p className="text-xs font-medium text-navy-800">
                        {alert.medicineName}{' '}
                        <span className="text-navy-500">· {alert.compartment}</span>
                      </p>

                      <p className="text-xs text-navy-600">{alert.delayLabel}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-500 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-navy-400" aria-hidden="true" />
                    Scheduled {alert.scheduledTime}
                  </span>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectPatient(alert.patientId)}
                    >
                      Inspect
                    </Button>
                    <Button
                      variant={isAcknowledged ? 'outline' : 'primary'}
                      size="sm"
                      onClick={() => onAcknowledge(alert.id)}
                    >
                      {isAcknowledged ? 'Undo' : 'Acknowledge'}
                    </Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
