import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  BellOff,
  Calendar,
  Clock,
  Eye,
  MoreVertical,
  PauseCircle,
  Pencil,
  PlayCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { formatIsoDateShort } from '../../data/medicinesMockData'
import {
  formatDaysSummary,
  formatTime24To12,
} from '../../data/schedulesMockData'
import type { MedicineRecord } from '../../types/medicine'
import type { BadgeTone } from '../../types/navigation'
import type { PatientRecord } from '../../types/patient'
import type {
  MedicationScheduleRecord,
  ScheduleStatus,
} from '../../types/schedule'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export type ScheduleStatusFilter = 'All' | ScheduleStatus

export interface ScheduleDirectoryTableProps {
  schedules: MedicationScheduleRecord[]
  totalCount: number
  patientMap: Map<string, PatientRecord>
  medicineMap: Map<string, MedicineRecord>
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: ScheduleStatusFilter
  onStatusFilterChange: (status: ScheduleStatusFilter) => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  onSelectSchedule: (schedule: MedicationScheduleRecord) => void
  onEditSchedule: (schedule: MedicationScheduleRecord) => void
  onTogglePauseResume: (schedule: MedicationScheduleRecord) => void
  onRequestDelete: (schedule: MedicationScheduleRecord) => void
}

const STATUS_BADGE_TONE: Record<ScheduleStatus, BadgeTone> = {
  Active: 'emerald',
  Paused: 'amber',
  Completed: 'neutral',
}

const STATUS_FILTERS: ScheduleStatusFilter[] = [
  'All',
  'Active',
  'Paused',
  'Completed',
]

export function ScheduleDirectoryTable({
  schedules,
  totalCount,
  patientMap,
  medicineMap,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  hasActiveFilters,
  onClearFilters,
  onSelectSchedule,
  onEditSchedule,
  onTogglePauseResume,
  onRequestDelete,
}: ScheduleDirectoryTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const menuContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!openMenuId) return

    const handleMouseDown = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null)
      }
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openMenuId])

  return (
    <Card padding="md" className="flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="schedule-directory-search" className="sr-only">
              Search schedules by patient or medicine
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
              aria-hidden="true"
            />
            <input
              id="schedule-directory-search"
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
                aria-label="Clear search"
                className="focus-ring absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-navy-400 hover:bg-slate-200/70 hover:text-navy-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter schedules by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onStatusFilterChange(status)}
                  aria-pressed={active}
                  className={cn(
                    'focus-ring rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                      : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50 hover:text-navy-900',
                  )}
                >
                  {status}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters}>
              Clear filters
            </Button>
          )}
          <span className="text-xs text-navy-500">
            Showing <strong className="text-navy-800">{schedules.length}</strong>{' '}
            of <strong className="text-navy-800">{totalCount}</strong>
          </span>
        </div>
      </div>

      {/* Empty State */}
      {schedules.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center">
          <p className="text-sm font-semibold text-navy-900">
            No matching medication schedules
          </p>
          <p className="mt-1 text-xs text-navy-500">
            Adjust your search query or clear the status filter.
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
        <div ref={menuContainerRef}>
          {/* Mobile & Tablet Cards */}
          <ul
            className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden"
            aria-label="Schedule directory cards"
          >
            {schedules.map((schedule) => {
              const patient = patientMap.get(schedule.patientId)
              const medicine = medicineMap.get(schedule.medicineId)
              const canPauseOrResume = schedule.status !== 'Completed'
              const timesSummary = schedule.times
                .map(formatTime24To12)
                .join(', ')

              return (
                <li
                  key={schedule.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectSchedule(schedule)}
                        className="focus-ring min-w-0 text-left rounded-lg cursor-pointer"
                      >
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {medicine?.name ?? 'Medicine'}{' '}
                          <span className="font-normal text-navy-600">
                            {medicine?.strength}
                          </span>
                        </p>
                        <p className="text-xs font-medium text-navy-600">
                          {patient?.fullName ?? 'Patient'} · {schedule.doseAmount}
                        </p>
                      </button>
                      <Badge tone={STATUS_BADGE_TONE[schedule.status]} dot>
                        {schedule.status}
                      </Badge>
                    </div>

                    <div className="mt-3 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-navy-600">
                      <p className="flex items-center gap-1.5 font-medium text-navy-800 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-emerald-600" />
                        {timesSummary}
                      </p>
                      <p>
                        {schedule.frequency} ·{' '}
                        {formatDaysSummary(schedule.daysOfWeek)}
                      </p>
                      <p className="flex items-center gap-1.5 text-navy-500 tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-navy-400" />
                        {formatIsoDateShort(schedule.startDate)} –{' '}
                        {formatIsoDateShort(schedule.endDate)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-slate-200/80 pt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectSchedule(schedule)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEditSchedule(schedule)}
                    >
                      Edit
                    </Button>
                    {canPauseOrResume && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onTogglePauseResume(schedule)}
                      >
                        {schedule.status === 'Active' ? 'Pause' : 'Resume'}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete schedule for ${patient?.fullName ?? 'patient'}`}
                      onClick={() => onRequestDelete(schedule)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>

          {/* Desktop Table */}
          <div className="mt-4 hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[1000px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
                  <th scope="col" className="py-3 pr-4">
                    Patient
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Medicine & Dose
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Scheduled Time
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Frequency
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Selected Days
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Start / End Date
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Status
                  </th>
                  <th scope="col" className="py-3 pl-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {schedules.map((schedule, index) => {
                  const patient = patientMap.get(schedule.patientId)
                  const medicine = medicineMap.get(schedule.medicineId)
                  const menuOpen = openMenuId === schedule.id
                  const openUpward =
                    schedules.length > 3 && index >= schedules.length - 2
                  const canPauseOrResume = schedule.status !== 'Completed'
                  const timesSummary = schedule.times
                    .map(formatTime24To12)
                    .join(', ')

                  return (
                    <tr
                      key={schedule.id}
                      onClick={() => onSelectSchedule(schedule)}
                      className="group cursor-pointer transition-colors hover:bg-slate-50/90"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white"
                          >
                            {patient?.initials ?? 'PT'}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-navy-900 group-hover:text-emerald-700">
                              {patient?.fullName ?? 'Unknown Patient'}
                            </p>
                            <p className="text-[11px] text-navy-500">
                              #{patient?.boxId ?? 'SPB'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="font-semibold text-navy-900">
                          {medicine?.name ?? 'Unknown Medicine'}{' '}
                          <span className="font-normal text-navy-500">
                            {medicine?.strength}
                          </span>
                        </p>
                        <p className="text-xs text-navy-600">
                          Dose: {schedule.doseAmount}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="text-xs font-semibold text-navy-800 tabular-nums">
                          {timesSummary}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-navy-500">
                          {schedule.reminderEnabled ? (
                            <>
                              <Bell className="h-3 w-3 text-emerald-600" />
                              Reminders on
                            </>
                          ) : (
                            <>
                              <BellOff className="h-3 w-3 text-navy-400" />
                              Reminders off
                            </>
                          )}
                        </p>
                      </td>

                      <td className="px-3 py-3.5 text-xs font-medium text-navy-800">
                        {schedule.frequency}
                      </td>

                      <td className="px-3 py-3.5 text-xs text-navy-700">
                        {formatDaysSummary(schedule.daysOfWeek)}
                      </td>

                      <td className="px-3 py-3.5 text-xs text-navy-600 tabular-nums">
                        <p className="font-medium text-navy-800">
                          {formatIsoDateShort(schedule.startDate)}
                        </p>
                        <p className="text-[11px] text-navy-500">
                          to {formatIsoDateShort(schedule.endDate)}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <Badge tone={STATUS_BADGE_TONE[schedule.status]} dot>
                          {schedule.status}
                        </Badge>
                      </td>

                      <td
                        className="relative py-3.5 pl-3 text-right"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Schedule actions for ${patient?.fullName ?? 'patient'}`}
                          aria-haspopup="menu"
                          aria-expanded={menuOpen}
                          onClick={() =>
                            setOpenMenuId((prev) =>
                              prev === schedule.id ? null : schedule.id,
                            )
                          }
                          className={cn(
                            'focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer',
                            menuOpen
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-white text-navy-600 hover:bg-slate-100 hover:text-navy-900',
                          )}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {menuOpen && (
                          <div
                            role="menu"
                            aria-label="Schedule actions"
                            className={cn(
                              'absolute right-0 z-20 w-44 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-(--shadow-popover)',
                              openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
                            )}
                          >
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null)
                                onSelectSchedule(schedule)
                              }}
                              className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-navy-800 hover:bg-slate-50 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5 text-navy-500" />
                              View Details
                            </button>

                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null)
                                onEditSchedule(schedule)
                              }}
                              className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-navy-800 hover:bg-slate-50 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5 text-emerald-600" />
                              Edit Schedule
                            </button>

                            {canPauseOrResume && (
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null)
                                  onTogglePauseResume(schedule)
                                }}
                                className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-navy-800 hover:bg-slate-50 cursor-pointer"
                              >
                                {schedule.status === 'Active' ? (
                                  <>
                                    <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                                    Pause Schedule
                                  </>
                                ) : (
                                  <>
                                    <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                                    Resume Schedule
                                  </>
                                )}
                              </button>
                            )}

                            <div className="my-1 border-t border-slate-100" />

                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null)
                                onRequestDelete(schedule)
                              }}
                              className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete Schedule
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  )
}
