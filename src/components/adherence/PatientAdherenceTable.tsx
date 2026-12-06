import { ArrowDownUp, ChevronRight, Search, X } from 'lucide-react'
import type {
  AdherenceStatusTier,
  PatientAdherenceSummary,
} from '../../types/adherence'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export type AdherenceStatusFilter = 'All' | AdherenceStatusTier

export type AdherenceSortOption =
  | 'adherence-asc'
  | 'adherence-desc'
  | 'name-asc'
  | 'missed-desc'

export interface PatientAdherenceTableProps {
  rows: PatientAdherenceSummary[]
  totalCount: number
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: AdherenceStatusFilter
  onStatusFilterChange: (status: AdherenceStatusFilter) => void
  sortOption: AdherenceSortOption
  onSortChange: (sort: AdherenceSortOption) => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  onSelectPatient: (patient: PatientAdherenceSummary) => void
}

const STATUS_BADGE_TONE: Record<AdherenceStatusTier, BadgeTone> = {
  Good: 'emerald',
  'Needs Attention': 'amber',
  Critical: 'rose',
}

const STATUS_OPTIONS: AdherenceStatusFilter[] = [
  'All',
  'Good',
  'Needs Attention',
  'Critical',
]

function getBarColor(percent: number): string {
  if (percent >= 90) return 'bg-emerald-600'
  if (percent >= 80) return 'bg-amber-500'
  return 'bg-rose-500'
}

export function PatientAdherenceTable({
  rows,
  totalCount,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortOption,
  onSortChange,
  hasActiveFilters,
  onClearFilters,
  onSelectPatient,
}: PatientAdherenceTableProps) {
  return (
    <Card padding="md" className="flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="adherence-patient-search" className="sr-only">
              Search patient adherence by name
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
              aria-hidden="true"
            />
            <input
              id="adherence-patient-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search patient name..."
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
            aria-label="Filter patients by adherence status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_OPTIONS.map((status) => {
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

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
            <ArrowDownUp className="h-3.5 w-3.5 text-navy-400" aria-hidden="true" />
            <span className="sr-only">Sort patient adherence</span>
            <select
              aria-label="Sort patient adherence"
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as AdherenceSortOption)}
              className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
            >
              <option value="adherence-asc">Adherence (Lowest first)</option>
              <option value="adherence-desc">Adherence (Highest first)</option>
              <option value="missed-desc">Missed Doses (Highest first)</option>
              <option value="name-asc">Patient Name (A–Z)</option>
            </select>
          </label>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-navy-500">
        <span>
          Showing <strong className="text-navy-800">{rows.length}</strong> of{' '}
          <strong className="text-navy-800">{totalCount}</strong> patients
        </span>
        <span className="hidden sm:inline">
          Click any patient row to inspect medicine breakdown and event timeline
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center">
          <p className="text-sm font-semibold text-navy-900">
            No matching patient adherence records
          </p>
          <p className="mt-1 text-xs text-navy-500">
            Try clearing your search or status filter.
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
        <>
          {/* Mobile single-column cards */}
          <ul className="mt-4 space-y-3 md:hidden">
            {rows.map((row) => (
              <li key={row.patientId}>
                <button
                  type="button"
                  onClick={() => onSelectPatient(row)}
                  className="focus-ring flex w-full flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-left transition-colors hover:border-emerald-200 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                        {row.patientInitials}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {row.patientName}
                        </p>
                        <p className="text-xs text-navy-500">#{row.boxId}</p>
                      </div>
                    </div>
                    <Badge tone={STATUS_BADGE_TONE[row.status]} dot>
                      {row.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-3 text-xs tabular-nums">
                    <div>
                      <p className="text-navy-500">Scheduled</p>
                      <p className="font-semibold text-navy-900">
                        {row.eligibleScheduled}
                      </p>
                    </div>
                    <div>
                      <p className="text-navy-500">Taken</p>
                      <p className="font-semibold text-emerald-700">
                        {row.takenCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-navy-500">Missed</p>
                      <p className="font-semibold text-rose-600">
                        {row.missedCount}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-xs">
                    <span className="text-navy-500 truncate">
                      {row.lastActivityLabel}
                    </span>
                    <span className="font-bold text-navy-900 tabular-nums shrink-0">
                      {row.adherencePercent}%
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>

          {/* Desktop & Tablet Table */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
                  <th scope="col" className="py-3 pr-4">
                    Patient
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Eligible Scheduled
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Taken Doses
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Missed Doses
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Adherence
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Last Recorded Activity
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Status
                  </th>
                  <th scope="col" className="py-3 pl-2 text-right">
                    <span className="sr-only">Inspect</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rows.map((row) => (
                  <tr
                    key={row.patientId}
                    onClick={() => onSelectPatient(row)}
                    className="group cursor-pointer transition-colors hover:bg-slate-50/90"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white"
                        >
                          {row.patientInitials}
                        </span>
                        <div>
                          <p className="font-semibold text-navy-900 group-hover:text-emerald-700">
                            {row.patientName}
                          </p>
                          <p className="text-xs text-navy-500">
                            #{row.boxId} · {row.excludedFuture} upcoming excluded
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-right font-semibold text-navy-800 tabular-nums">
                      {row.eligibleScheduled}
                    </td>

                    <td className="px-3 py-3.5 text-right font-semibold text-emerald-700 tabular-nums">
                      {row.takenCount}
                    </td>

                    <td className="px-3 py-3.5 text-right font-semibold text-rose-600 tabular-nums">
                      {row.missedCount}
                    </td>

                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              getBarColor(row.adherencePercent),
                            )}
                            style={{ width: `${row.adherencePercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-navy-900 tabular-nums">
                          {row.adherencePercent}%
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-xs text-navy-600 tabular-nums">
                      {row.lastActivityLabel}
                    </td>

                    <td className="px-3 py-3.5">
                      <Badge tone={STATUS_BADGE_TONE[row.status]} dot>
                        {row.status}
                      </Badge>
                    </td>

                    <td className="py-3.5 pl-2 text-right">
                      <button
                        type="button"
                        aria-label={`Inspect adherence for ${row.patientName}`}
                        onClick={(event) => {
                          event.stopPropagation()
                          onSelectPatient(row)
                        }}
                        className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-navy-400 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                      >
                        <ChevronRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600"
                          aria-hidden="true"
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  )
}
