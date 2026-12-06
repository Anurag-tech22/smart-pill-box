import { Check, RotateCcw, Search, X } from 'lucide-react'
import type {
  DoseActivityStatus,
  MedicationActivityRecord,
  PatientOverviewRecord,
} from '../../types/caregiver'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardHeader } from '../ui/Card'

export type ActivityStatusFilter = 'All' | DoseActivityStatus

export interface MedicationActivityTableProps {
  records: MedicationActivityRecord[]
  allRecordsCount: number
  statusCounts: Record<ActivityStatusFilter, number>
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: ActivityStatusFilter
  onStatusFilterChange: (status: ActivityStatusFilter) => void
  selectedPatient: PatientOverviewRecord | null
  onClearPatientFilter: () => void
  manuallyTakenIds: string[]
  onToggleMarkTaken: (recordId: string) => void
  onSelectPatient: (patientId: string) => void
}

const STATUS_BADGE_TONE: Record<DoseActivityStatus, BadgeTone> = {
  Taken: 'emerald',
  Upcoming: 'amber',
  Missed: 'rose',
}

const FILTER_OPTIONS: ActivityStatusFilter[] = [
  'All',
  'Taken',
  'Upcoming',
  'Missed',
]

export function MedicationActivityTable({
  records,
  allRecordsCount,
  statusCounts,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedPatient,
  onClearPatientFilter,
  manuallyTakenIds,
  onToggleMarkTaken,
  onSelectPatient,
}: MedicationActivityTableProps) {
  return (
    <Card padding="md" className="flex flex-col">
      <CardHeader
        title="Today's Medication Activity"
        description={`Showing ${records.length} of ${allRecordsCount} scheduled compartment events`}
        action={
          selectedPatient ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <span>Patient: {selectedPatient.name}</span>
              <button
                type="button"
                onClick={onClearPatientFilter}
                aria-label="Clear patient activity filter"
                className="focus-ring rounded-full p-0.5 hover:bg-emerald-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : undefined
        }
      />

      {/* Search and status controls */}
      <div className="mt-5 flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-xs">
          <label htmlFor="activity-search" className="sr-only">
            Search patient or medicine
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
            aria-hidden="true"
          />
          <input
            id="activity-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search patient or medicine..."
            className="focus-ring h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-9 pl-9 text-sm text-navy-900 placeholder:text-navy-400 transition-colors focus:border-emerald-500 focus:bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="focus-ring absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-navy-400 hover:bg-slate-200/70 hover:text-navy-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter medication activity by status"
          className="flex flex-wrap items-center gap-1.5"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option
            return (
              <button
                key={option}
                type="button"
                onClick={() => onStatusFilterChange(option)}
                aria-pressed={active}
                className={cn(
                  'focus-ring inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                    : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50 hover:text-navy-900',
                )}
              >
                <span>{option}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums',
                    active
                      ? 'bg-emerald-700/80 text-white'
                      : 'bg-slate-100 text-navy-600',
                  )}
                >
                  {statusCounts[option]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Empty search/filter state */}
      {records.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
          <p className="text-sm font-semibold text-navy-900">
            No matching medication records
          </p>
          <p className="mt-1 text-xs text-navy-500">
            Try clearing your search input or switching the status filter.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              onSearchChange('')
              onStatusFilterChange('All')
              onClearPatientFilter()
            }}
          >
            Reset all filters
          </Button>
        </div>
      ) : (
        <>
          {/* Mobile single-column card list */}
          <ul className="mt-4 space-y-3 sm:hidden">
            {records.map((record) => {
              const isManuallyTaken = manuallyTakenIds.includes(record.id)
              return (
                <li
                  key={record.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectPatient(record.patientId)}
                        className="focus-ring rounded text-left text-sm font-semibold text-navy-900 hover:text-emerald-700 cursor-pointer"
                      >
                        {record.patientName}
                      </button>
                      <p className="text-xs font-medium text-navy-700">
                        {record.medicineName} · {record.dosage}
                      </p>
                    </div>
                    <Badge tone={STATUS_BADGE_TONE[record.status]} dot>
                      {record.status}
                    </Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-xs text-navy-500 tabular-nums">
                    <span>
                      Scheduled {record.scheduledTime} · Updated {record.lastUpdated}
                    </span>
                    {(record.status !== 'Taken' || isManuallyTaken) && (
                      <Button
                        variant={isManuallyTaken ? 'outline' : 'ghost'}
                        size="sm"
                        onClick={() => onToggleMarkTaken(record.id)}
                      >
                        {isManuallyTaken ? 'Undo' : 'Mark Taken'}
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>

          {/* Tablet & Desktop clean table */}
          <div className="mt-4 hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
                  <th scope="col" className="py-3 pr-4">
                    Patient
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Medicine
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Scheduled
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Last Updated
                  </th>
                  <th scope="col" className="py-3 pl-3 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {records.map((record) => {
                  const isManuallyTaken = manuallyTakenIds.includes(record.id)
                  return (
                    <tr
                      key={record.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="py-3.5 pr-4">
                        <button
                          type="button"
                          onClick={() => onSelectPatient(record.patientId)}
                          className="focus-ring rounded text-left font-semibold text-navy-900 hover:text-emerald-700 cursor-pointer"
                        >
                          {record.patientName}
                        </button>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium text-navy-800">
                          {record.medicineName}{' '}
                          <span className="text-navy-500">{record.dosage}</span>
                        </p>
                        <p className="text-xs text-navy-500">
                          {record.compartment}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 font-medium text-navy-700 tabular-nums">
                        {record.scheduledTime}
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge tone={STATUS_BADGE_TONE[record.status]} dot>
                          {record.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5 text-xs font-medium text-navy-500 tabular-nums">
                        {record.lastUpdated}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        {record.status !== 'Taken' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Check className="h-3.5 w-3.5 text-emerald-600" />}
                            onClick={() => onToggleMarkTaken(record.id)}
                          >
                            Mark Taken
                          </Button>
                        ) : isManuallyTaken ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                            onClick={() => onToggleMarkTaken(record.id)}
                          >
                            Undo
                          </Button>
                        ) : (
                          <span className="text-xs font-medium text-navy-400">
                            Confirmed
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  )
}
