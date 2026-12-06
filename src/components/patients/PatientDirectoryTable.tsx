import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownUp,
  Eye,
  MoreVertical,
  Pencil,
  Phone,
  Pill,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import type {
  PatientRecord,
  PatientSortOption,
  PatientStatus,
} from '../../types/patient'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export type PatientStatusFilter = 'All' | PatientStatus

export interface PatientDirectoryTableProps {
  patients: PatientRecord[]
  totalCount: number
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: PatientStatusFilter
  onStatusFilterChange: (status: PatientStatusFilter) => void
  sortOption: PatientSortOption
  onSortChange: (sort: PatientSortOption) => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  onSelectPatient: (patient: PatientRecord) => void
  onEditPatient: (patient: PatientRecord) => void
  onRequestDelete: (patient: PatientRecord) => void
}

const STATUS_BADGE_TONE: Record<PatientStatus, BadgeTone> = {
  Active: 'emerald',
  'Needs Attention': 'amber',
  Inactive: 'neutral',
}

const STATUS_FILTER_OPTIONS: PatientStatusFilter[] = [
  'All',
  'Active',
  'Needs Attention',
  'Inactive',
]

function getAdherenceBarColor(rate: number): string {
  if (rate >= 90) return 'bg-emerald-600'
  if (rate >= 80) return 'bg-amber-500'
  return 'bg-rose-500'
}

export function PatientDirectoryTable({
  patients,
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
  onEditPatient,
  onRequestDelete,
}: PatientDirectoryTableProps) {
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

  const handleToggleSort = (column: 'name' | 'adherence') => {
    if (column === 'name') {
      onSortChange(sortOption === 'name-asc' ? 'name-desc' : 'name-asc')
    } else {
      onSortChange(
        sortOption === 'adherence-desc' ? 'adherence-asc' : 'adherence-desc',
      )
    }
  }

  return (
    <Card padding="md" className="flex flex-col">
      {/* Toolbar: Search, Status Filter, Sort, Clear */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="patient-directory-search" className="sr-only">
              Search patients by name
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
              aria-hidden="true"
            />
            <input
              id="patient-directory-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by patient name..."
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
            aria-label="Filter patients by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_FILTER_OPTIONS.map((status) => {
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
            <span className="sr-only">Sort patients</span>
            <select
              aria-label="Sort patients"
              value={sortOption}
              onChange={(event) =>
                onSortChange(event.target.value as PatientSortOption)
              }
              className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
            >
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="adherence-desc">Adherence (High–Low)</option>
              <option value="adherence-asc">Adherence (Low–High)</option>
            </select>
          </label>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="mt-3 flex items-center justify-between text-xs text-navy-500">
        <span>
          Showing <strong className="text-navy-800">{patients.length}</strong> of{' '}
          <strong className="text-navy-800">{totalCount}</strong> patients
        </span>
        <span className="hidden sm:inline">
          Click any patient row to view full profile and daily doses
        </span>
      </div>

      {/* Empty state */}
      {patients.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center">
          <p className="text-sm font-semibold text-navy-900">
            No patients match your filters
          </p>
          <p className="mt-1 text-xs text-navy-500">
            Try searching a different name or clearing the active status filter.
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
          {/* Mobile single-column list */}
          <ul className="mt-4 space-y-3 md:hidden" aria-label="Patient directory list">
            {patients.map((patient) => (
              <li
                key={patient.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectPatient(patient)}
                    className="focus-ring flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white"
                    >
                      {patient.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {patient.fullName}
                      </p>
                      <p className="text-xs text-navy-500">
                        {patient.age} yrs · {patient.gender} · #{patient.boxId}
                      </p>
                    </div>
                  </button>

                  <Badge tone={STATUS_BADGE_TONE[patient.status]} dot>
                    {patient.status}
                  </Badge>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3 text-xs text-navy-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-navy-400" aria-hidden="true" />
                    {patient.contactNumber}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Pill className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    {patient.assignedMedicines.length} medicines
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          getAdherenceBarColor(patient.adherenceRate),
                        )}
                        style={{ width: `${patient.adherenceRate}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-navy-900 tabular-nums">
                      {patient.adherenceRate}%
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectPatient(patient)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEditPatient(patient)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${patient.fullName}`}
                      onClick={() => onRequestDelete(patient)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Tablet & Desktop Table */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
                  <th scope="col" className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => handleToggleSort('name')}
                      className="focus-ring inline-flex items-center gap-1 rounded uppercase hover:text-navy-900 cursor-pointer"
                    >
                      Patient
                      <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Age
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Gender
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Contact
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Assigned Medicines
                  </th>
                  <th scope="col" className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleSort('adherence')}
                      className="focus-ring inline-flex items-center gap-1 rounded uppercase hover:text-navy-900 cursor-pointer"
                    >
                      Adherence
                      <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                    </button>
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
                {patients.map((patient, index) => {
                  const menuOpen = openMenuId === patient.id
                  const openUpward =
                    patients.length > 3 && index >= patients.length - 2

                  return (
                    <tr
                      key={patient.id}
                      onClick={() => onSelectPatient(patient)}
                      className="group cursor-pointer transition-colors hover:bg-slate-50/90"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                              patient.status === 'Needs Attention'
                                ? 'border border-amber-200 bg-amber-50 text-amber-700'
                                : patient.status === 'Inactive'
                                  ? 'border border-slate-200 bg-slate-100 text-navy-600'
                                  : 'bg-navy-900 text-white',
                            )}
                          >
                            {patient.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-navy-900 group-hover:text-emerald-700">
                              {patient.fullName}
                            </p>
                            <p className="text-xs text-navy-500">
                              #{patient.boxId} · {patient.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 font-medium text-navy-700 tabular-nums">
                        {patient.age}
                      </td>

                      <td className="px-3 py-3.5 text-navy-600">
                        {patient.gender}
                      </td>

                      <td className="px-3 py-3.5 text-xs font-medium text-navy-700 tabular-nums">
                        {patient.contactNumber}
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Pill
                            className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-semibold text-navy-800">
                            {patient.assignedMedicines.length}{' '}
                            {patient.assignedMedicines.length === 1
                              ? 'medicine'
                              : 'medicines'}
                          </span>
                        </div>
                        {patient.assignedMedicines.length > 0 ? (
                          <p className="mt-0.5 max-w-[190px] truncate text-xs text-navy-500">
                            {patient.assignedMedicines
                              .map((med) => med.name)
                              .join(', ')}
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-navy-400">
                            None assigned yet
                          </p>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all',
                                getAdherenceBarColor(patient.adherenceRate),
                              )}
                              style={{ width: `${patient.adherenceRate}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-navy-900 tabular-nums">
                            {patient.adherenceRate}%
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <Badge tone={STATUS_BADGE_TONE[patient.status]} dot>
                          {patient.status}
                        </Badge>
                      </td>

                      <td
                        className="relative py-3.5 pl-3 text-right"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Actions for ${patient.fullName}`}
                          aria-haspopup="menu"
                          aria-expanded={menuOpen}
                          onClick={() =>
                            setOpenMenuId((prev) =>
                              prev === patient.id ? null : patient.id,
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
                            aria-label={`Patient actions for ${patient.fullName}`}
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
                                onSelectPatient(patient)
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
                                onEditPatient(patient)
                              }}
                              className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-navy-800 hover:bg-slate-50 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5 text-emerald-600" />
                              Edit Patient
                            </button>

                            <div className="my-1 border-t border-slate-100" />

                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null)
                                onRequestDelete(patient)
                              }}
                              className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete Patient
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
