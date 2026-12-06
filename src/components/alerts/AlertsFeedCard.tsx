import {
  AlertOctagon,
  AlertTriangle,
  BatteryWarning,
  BellRing,
  CheckCircle2,
  Clock,
  Cpu,
  Mail,
  MailOpen,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { ALERT_CATEGORIES } from '../../data/alertsMockData'
import type {
  AlertCategory,
  AlertRecord,
  AlertSeverity,
} from '../../types/alert'
import type { MedicineRecord } from '../../types/medicine'
import type { BadgeTone } from '../../types/navigation'
import type { PatientRecord } from '../../types/patient'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export type AlertCategoryFilter = 'All' | AlertCategory
export type AlertSeverityFilter = 'All' | AlertSeverity
export type AlertReadFilter = 'All' | 'Unread' | 'Read'
export type AlertResolvedFilter = 'All' | 'Active' | 'Resolved'

export interface AlertsFeedCardProps {
  alerts: AlertRecord[]
  totalAlertsCount: number
  categoryCounts: Record<AlertCategoryFilter, number>
  patientMap: Map<string, PatientRecord>
  medicineMap: Map<string, MedicineRecord>
  categoryFilter: AlertCategoryFilter
  onCategoryFilterChange: (cat: AlertCategoryFilter) => void
  searchQuery: string
  onSearchChange: (val: string) => void
  severityFilter: AlertSeverityFilter
  onSeverityFilterChange: (sev: AlertSeverityFilter) => void
  readFilter: AlertReadFilter
  onReadFilterChange: (val: AlertReadFilter) => void
  resolvedFilter: AlertResolvedFilter
  onResolvedFilterChange: (val: AlertResolvedFilter) => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  onSelectAlert: (alert: AlertRecord) => void
  onToggleRead: (alertId: string) => void
  onToggleResolved: (alertId: string) => void
  onRequestDelete: (alert: AlertRecord) => void
}

const SEVERITY_TONE: Record<AlertSeverity, BadgeTone> = {
  Critical: 'rose',
  High: 'amber',
  Medium: 'navy',
  Low: 'neutral',
}

const CATEGORY_ICON: Record<AlertCategory, typeof AlertOctagon> = {
  'Missed Dose': AlertOctagon,
  'Upcoming Reminder': Clock,
  'Device Warning': AlertTriangle,
  'Low Battery': BatteryWarning,
  'System Notification': BellRing,
}

export function AlertsFeedCard({
  alerts,
  totalAlertsCount,
  categoryCounts,
  patientMap,
  medicineMap,
  categoryFilter,
  onCategoryFilterChange,
  searchQuery,
  onSearchChange,
  severityFilter,
  onSeverityFilterChange,
  readFilter,
  onReadFilterChange,
  resolvedFilter,
  onResolvedFilterChange,
  hasActiveFilters,
  onClearFilters,
  onSelectAlert,
  onToggleRead,
  onToggleResolved,
  onRequestDelete,
}: AlertsFeedCardProps) {
  const tabs: AlertCategoryFilter[] = ['All', ...ALERT_CATEGORIES]

  return (
    <Card padding="md" className="flex flex-col">
      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Alert category filter"
        className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-100 pb-3.5"
      >
        {tabs.map((tab) => {
          const active = categoryFilter === tab
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryFilterChange(tab)}
              className={cn(
                'focus-ring inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                  : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50 hover:text-navy-900',
              )}
            >
              <span>{tab}</span>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums',
                  active
                    ? 'bg-emerald-700/80 text-white'
                    : 'bg-slate-100 text-navy-600',
                )}
              >
                {categoryCounts[tab]}
              </span>
            </button>
          )
        })}
      </div>

      {/* Search & Secondary Filters */}
      <div className="mt-4 flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <label htmlFor="alerts-search" className="sr-only">
            Search alerts by patient, medicine, or title
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
            aria-hidden="true"
          />
          <input
            id="alerts-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search patient, medicine, or alert..."
            className="focus-ring h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-9 pl-9 text-sm text-navy-900 placeholder:text-navy-400 transition-colors focus:border-emerald-500 focus:bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="focus-ring absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-navy-400 hover:bg-slate-200/70 hover:text-navy-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
            <span className="text-navy-500">Severity:</span>
            <select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(e) =>
                onSeverityFilterChange(e.target.value as AlertSeverityFilter)
              }
              className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
            >
              <option value="All">All</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
            <span className="text-navy-500">Read:</span>
            <select
              aria-label="Filter by read status"
              value={readFilter}
              onChange={(e) =>
                onReadFilterChange(e.target.value as AlertReadFilter)
              }
              className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
            >
              <option value="All">All</option>
              <option value="Unread">Unread</option>
              <option value="Read">Read</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
            <span className="text-navy-500">State:</span>
            <select
              aria-label="Filter by resolved status"
              value={resolvedFilter}
              onChange={(e) =>
                onResolvedFilterChange(e.target.value as AlertResolvedFilter)
              }
              className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Resolved">Resolved</option>
            </select>
          </label>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-3 flex items-center justify-between text-xs text-navy-500">
        <span>
          Showing <strong className="text-navy-800">{alerts.length}</strong> of{' '}
          <strong className="text-navy-800">{totalAlertsCount}</strong> alerts
        </span>
        <span className="hidden sm:inline">
          Click any alert card to view full details and actions
        </span>
      </div>

      {/* Empty States */}
      {totalAlertsCount === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center">
          <CheckCircle2 className="h-9 w-9 text-emerald-600" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-navy-900">
            No alerts in your feed
          </p>
          <p className="mt-1 text-xs text-navy-500">
            All demonstration alerts have been cleared from local state.
          </p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center">
          <p className="text-sm font-semibold text-navy-900">
            No alerts match your current filters
          </p>
          <p className="mt-1 text-xs text-navy-500">
            Try resetting the search text, category tab, or severity filter.
          </p>
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={onClearFilters}
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <ul className="mt-4 space-y-3" aria-label="Alerts feed">
          {alerts.map((alert) => {
            const patient = alert.patientId
              ? patientMap.get(alert.patientId)
              : undefined
            const medicine = alert.medicineId
              ? medicineMap.get(alert.medicineId)
              : undefined
            const CategoryIcon = CATEGORY_ICON[alert.category]

            return (
              <li
                key={alert.id}
                onClick={() => onSelectAlert(alert)}
                className={cn(
                  'group cursor-pointer rounded-2xl border p-4 transition-colors',
                  alert.isResolved
                    ? 'border-slate-200/80 bg-slate-50/60'
                    : !alert.isRead
                      ? 'border-slate-300 bg-white shadow-2xs hover:border-emerald-300'
                      : 'border-slate-200 bg-white hover:border-slate-300',
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                        alert.isResolved
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                          : alert.severity === 'Critical'
                            ? 'border-rose-200 bg-rose-50 text-rose-600'
                            : alert.severity === 'High'
                              ? 'border-amber-200 bg-amber-50 text-amber-600'
                              : 'border-slate-200 bg-slate-100 text-navy-700',
                      )}
                    >
                      {alert.isResolved ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <CategoryIcon className="h-5 w-5" />
                      )}
                    </span>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {!alert.isRead && (
                          <span
                            title="Unread"
                            aria-label="Unread alert"
                            className="h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                          />
                        )}
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            onSelectAlert(alert)
                          }}
                          className={cn(
                            'focus-ring rounded text-left text-sm tracking-tight group-hover:text-emerald-700 cursor-pointer',
                            !alert.isRead
                              ? 'font-bold text-navy-900'
                              : 'font-semibold text-navy-800',
                          )}
                        >
                          {alert.title}
                        </button>
                      </div>

                      <p className="text-xs leading-relaxed text-navy-600">
                        {alert.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-navy-500">
                        <Badge tone={SEVERITY_TONE[alert.severity]} dot>
                          {alert.severity}
                        </Badge>
                        <Badge tone="neutral">{alert.category}</Badge>
                        <Badge
                          tone={alert.isResolved ? 'emerald' : 'amber'}
                          dot
                        >
                          {alert.isResolved ? 'Resolved' : 'Active'}
                        </Badge>

                        {patient && (
                          <span className="font-medium text-navy-700">
                            Patient: {patient.fullName}
                          </span>
                        )}
                        {medicine && (
                          <span className="font-medium text-navy-700">
                            · {medicine.name} {medicine.strength}
                          </span>
                        )}
                        {alert.deviceId && (
                          <span className="inline-flex items-center gap-1 text-navy-500">
                            · <Cpu className="h-3 w-3" /> #{alert.deviceId}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right timestamp + actions */}
                  <div
                    className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-100 pt-2.5 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-semibold text-navy-800 tabular-nums">
                        {alert.dateLabel} · {alert.timeLabel}
                      </p>
                      <p className="text-[11px] text-navy-500">
                        {alert.isRead ? 'Read' : 'Unread'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={
                          alert.isRead
                            ? `Mark ${alert.title} as unread`
                            : `Mark ${alert.title} as read`
                        }
                        leftIcon={
                          alert.isRead ? (
                            <Mail className="h-3.5 w-3.5" />
                          ) : (
                            <MailOpen className="h-3.5 w-3.5 text-emerald-600" />
                          )
                        }
                        onClick={() => onToggleRead(alert.id)}
                      >
                        <span className="hidden xl:inline">
                          {alert.isRead ? 'Unread' : 'Mark Read'}
                        </span>
                      </Button>

                      <Button
                        variant={alert.isResolved ? 'outline' : 'primary'}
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
                        {alert.isResolved ? 'Reopen' : 'Resolve'}
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete alert ${alert.title}`}
                        onClick={() => onRequestDelete(alert)}
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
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
