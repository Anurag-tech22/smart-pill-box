import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownUp,
  Calendar,
  Eye,
  MoreVertical,
  PauseCircle,
  Pencil,
  Pill,
  PlayCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import {
  formatIsoDateShort,
  MEDICINE_CATEGORIES,
} from '../../data/medicinesMockData'
import type {
  MedicineCategory,
  MedicineRecord,
  MedicineSortOption,
  MedicineStatus,
} from '../../types/medicine'
import type { BadgeTone } from '../../types/navigation'
import type { PatientRecord } from '../../types/patient'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export type MedicineStatusFilter = 'All' | MedicineStatus
export type MedicineCategoryFilter = 'All' | MedicineCategory

export interface MedicineDirectoryTableProps {
  medicines: MedicineRecord[]
  totalCount: number
  patientMap: Map<string, PatientRecord>
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: MedicineStatusFilter
  onStatusFilterChange: (status: MedicineStatusFilter) => void
  categoryFilter: MedicineCategoryFilter
  onCategoryFilterChange: (category: MedicineCategoryFilter) => void
  sortOption: MedicineSortOption
  onSortChange: (sort: MedicineSortOption) => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  onSelectMedicine: (medicine: MedicineRecord) => void
  onEditMedicine: (medicine: MedicineRecord) => void
  onTogglePauseResume: (medicine: MedicineRecord) => void
  onRequestDelete: (medicine: MedicineRecord) => void
}

const STATUS_BADGE_TONE: Record<MedicineStatus, BadgeTone> = {
  Active: 'emerald',
  Paused: 'amber',
  Completed: 'neutral',
}

const STATUS_OPTIONS: MedicineStatusFilter[] = [
  'All',
  'Active',
  'Paused',
  'Completed',
]

export function MedicineDirectoryTable({
  medicines,
  totalCount,
  patientMap,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortOption,
  onSortChange,
  hasActiveFilters,
  onClearFilters,
  onSelectMedicine,
  onEditMedicine,
  onTogglePauseResume,
  onRequestDelete,
}: MedicineDirectoryTableProps) {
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

  const handleToggleSort = (column: 'name' | 'start') => {
    if (column === 'name') {
      onSortChange(sortOption === 'name-asc' ? 'name-desc' : 'name-asc')
    } else {
      onSortChange(sortOption === 'start-desc' ? 'start-asc' : 'start-desc')
    }
  }

  return (
    <Card padding="md" className="flex flex-col">
      {/* Search, status, category, sort toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <label htmlFor="medicine-directory-search" className="sr-only">
              Search by medicine or patient name
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
              aria-hidden="true"
            />
            <input
              id="medicine-directory-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search medicine or patient name..."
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

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
              <span className="text-navy-500">Category:</span>
              <select
                aria-label="Filter by medicine category"
                value={categoryFilter}
                onChange={(event) =>
                  onCategoryFilterChange(
                    event.target.value as MedicineCategoryFilter,
                  )
                }
                className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <option value="All">All Categories</option>
                {MEDICINE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
              <ArrowDownUp className="h-3.5 w-3.5 text-navy-400" aria-hidden="true" />
              <span className="sr-only">Sort medicines</span>
              <select
                aria-label="Sort medicines"
                value={sortOption}
                onChange={(event) =>
                  onSortChange(event.target.value as MedicineSortOption)
                }
                className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <option value="name-asc">Medicine Name (A–Z)</option>
                <option value="name-desc">Medicine Name (Z–A)</option>
                <option value="start-desc">Start Date (Newest)</option>
                <option value="start-asc">Start Date (Oldest)</option>
              </select>
            </label>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={onClearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter medicines by status"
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

          <span className="text-xs text-navy-500">
            Showing <strong className="text-navy-800">{medicines.length}</strong> of{' '}
            <strong className="text-navy-800">{totalCount}</strong> medicines
          </span>
        </div>
      </div>

      {/* Empty state */}
      {medicines.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center">
          <p className="text-sm font-semibold text-navy-900">
            No matching prescriptions found
          </p>
          <p className="mt-1 text-xs text-navy-500">
            Adjust your medicine search, status filter, or category selection.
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
          {/* Mobile & Tablet Card Layout */}
          <ul
            className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden"
            aria-label="Medicine directory cards"
          >
            {medicines.map((medicine) => {
              const patient = patientMap.get(medicine.patientId)
              const canPauseOrResume = medicine.status !== 'Completed'

              return (
                <li
                  key={medicine.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectMedicine(medicine)}
                        className="focus-ring flex min-w-0 items-start gap-2.5 rounded-lg text-left cursor-pointer"
                      >
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                          <Pill className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy-900">
                            {medicine.name}{' '}
                            <span className="text-navy-600">
                              {medicine.strength}
                            </span>
                          </p>
                          <p className="text-xs text-navy-500">
                            {medicine.dosageForm} · {medicine.category}
                          </p>
                        </div>
                      </button>
                      <Badge tone={STATUS_BADGE_TONE[medicine.status]} dot>
                        {medicine.status}
                      </Badge>
                    </div>

                    <div className="mt-3 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs">
                      <p className="font-medium text-navy-800">
                        Patient:{' '}
                        <span className="font-semibold text-navy-900">
                          {patient?.fullName ?? 'Unassigned'}
                        </span>
                      </p>
                      <p className="text-navy-600">
                        <span className="font-medium text-navy-800">
                          {medicine.frequency}
                        </span>{' '}
                        · {medicine.doseAmount}
                      </p>
                      <p className="line-clamp-2 text-navy-600">
                        {medicine.instructions}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-navy-500 tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-navy-400" />
                        {formatIsoDateShort(medicine.startDate)} –{' '}
                        {formatIsoDateShort(medicine.endDate)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-slate-200/80 pt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectMedicine(medicine)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEditMedicine(medicine)}
                    >
                      Edit
                    </Button>
                    {canPauseOrResume && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onTogglePauseResume(medicine)}
                      >
                        {medicine.status === 'Active' ? 'Pause' : 'Resume'}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${medicine.name}`}
                      onClick={() => onRequestDelete(medicine)}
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
            <table className="w-full min-w-[1020px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
                  <th scope="col" className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => handleToggleSort('name')}
                      className="focus-ring inline-flex items-center gap-1 rounded uppercase hover:text-navy-900 cursor-pointer"
                    >
                      Medicine
                      <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Category
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Assigned Patient
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Dosage Instructions
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Frequency
                  </th>
                  <th scope="col" className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleSort('start')}
                      className="focus-ring inline-flex items-center gap-1 rounded uppercase hover:text-navy-900 cursor-pointer"
                    >
                      Start / End Date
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
                {medicines.map((medicine, index) => {
                  const patient = patientMap.get(medicine.patientId)
                  const menuOpen = openMenuId === medicine.id
                  const openUpward =
                    medicines.length > 3 && index >= medicines.length - 2
                  const canPauseOrResume = medicine.status !== 'Completed'

                  return (
                    <tr
                      key={medicine.id}
                      onClick={() => onSelectMedicine(medicine)}
                      className="group cursor-pointer transition-colors hover:bg-slate-50/90"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600"
                          >
                            <Pill className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-navy-900 group-hover:text-emerald-700">
                              {medicine.name}{' '}
                              <span className="font-medium text-navy-600">
                                {medicine.strength}
                              </span>
                            </p>
                            <p className="text-xs text-navy-500">
                              {medicine.dosageForm} · {medicine.doseAmount}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <Badge tone="neutral">{medicine.category}</Badge>
                      </td>

                      <td className="px-3 py-3.5">
                        {patient ? (
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white"
                            >
                              {patient.initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-navy-900">
                                {patient.fullName}
                              </p>
                              <p className="text-[11px] text-navy-500">
                                #{patient.boxId} · {medicine.compartment}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-navy-400">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="line-clamp-2 max-w-[240px] text-xs leading-relaxed text-navy-700">
                          {medicine.instructions}
                        </p>
                      </td>

                      <td className="px-3 py-3.5 text-xs font-medium text-navy-800">
                        {medicine.frequency}
                      </td>

                      <td className="px-3 py-3.5 text-xs text-navy-600 tabular-nums">
                        <p className="font-medium text-navy-800">
                          {formatIsoDateShort(medicine.startDate)}
                        </p>
                        <p className="text-[11px] text-navy-500">
                          to {formatIsoDateShort(medicine.endDate)}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <Badge tone={STATUS_BADGE_TONE[medicine.status]} dot>
                          {medicine.status}
                        </Badge>
                      </td>

                      <td
                        className="relative py-3.5 pl-3 text-right"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Actions for ${medicine.name}`}
                          aria-haspopup="menu"
                          aria-expanded={menuOpen}
                          onClick={() =>
                            setOpenMenuId((prev) =>
                              prev === medicine.id ? null : medicine.id,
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
                            aria-label={`Actions for ${medicine.name}`}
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
                                onSelectMedicine(medicine)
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
                                onEditMedicine(medicine)
                              }}
                              className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-navy-800 hover:bg-slate-50 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5 text-emerald-600" />
                              Edit Medicine
                            </button>

                            {canPauseOrResume && (
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null)
                                  onTogglePauseResume(medicine)
                                }}
                                className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-navy-800 hover:bg-slate-50 cursor-pointer"
                              >
                                {medicine.status === 'Active' ? (
                                  <>
                                    <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                                    Pause Medicine
                                  </>
                                ) : (
                                  <>
                                    <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                                    Resume Medicine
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
                                onRequestDelete(medicine)
                              }}
                              className="focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete Medicine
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
