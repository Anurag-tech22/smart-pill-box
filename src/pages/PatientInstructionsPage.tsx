import { useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Clock,
  History,
  Info,
  Pill,
  Search,
  Utensils,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageContainer } from '../components/layout/PageContainer'
import { PatientMedicineDetailModal } from '../components/patient/PatientMedicineDetailModal'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import {
  getActiveDemoPatient,
  PATIENT_MEDICINE_GUIDES,
} from '../data/patientPortalMockData'
import type { PatientMedicineGuide } from '../types/patientPortal'
import { cn } from '../utils/cn'

export function PatientInstructionsPage() {
  const navigate = useNavigate()
  const patient = useMemo(() => getActiveDemoPatient(), [])
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('All')
  const [selectedGuide, setSelectedGuide] =
    useState<PatientMedicineGuide | null>(null)

  const categories = useMemo(
    () => [
      'All',
      ...Array.from(new Set(PATIENT_MEDICINE_GUIDES.map((g) => g.category))),
    ],
    [],
  )

  const filteredGuides = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return PATIENT_MEDICINE_GUIDES.filter((guide) => {
      if (categoryFilter !== 'All' && guide.category !== categoryFilter) {
        return false
      }
      if (!query) return true
      return (
        guide.medicineName.toLowerCase().includes(query) ||
        guide.purpose.toLowerCase().includes(query) ||
        guide.instructions.toLowerCase().includes(query)
      )
    })
  }, [searchQuery, categoryFilter])

  const hasActiveFilters =
    searchQuery.trim().length > 0 || categoryFilter !== 'All'

  return (
    <PageContainer
      eyebrow={`Patient Portal · ${patient.fullName}`}
      breadcrumbs={['Patient Portal', 'My Daily Care', 'Medicine Instructions']}
      title="Medicine Instructions"
      description="Clear instructions, meal timing, and precautions for your prescribed medicines."
      maxWidth="narrow"
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            leftIcon={<Clock className="h-4 w-4 text-emerald-600" />}
            onClick={() => navigate('/patient/today')}
          >
            Today&apos;s Schedule
          </Button>
          <Button
            variant="outline"
            size="md"
            leftIcon={<History className="h-4 w-4 text-emerald-600" />}
            onClick={() => navigate('/patient/history')}
          >
            Dose History
          </Button>
        </div>
      }
    >
      {/* Important Medical Disclaimer */}
      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 text-xs text-navy-800">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong className="font-semibold text-navy-900">
            Demonstration Guide Only:
          </strong>{' '}
          These medicine instructions use fictional demonstration text and do
          not substitute for medical advice from your doctor, nurse, or
          pharmacist.
        </p>
      </div>

      {/* Search & Category Filters */}
      <Card padding="md" className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="patient-instructions-search" className="sr-only">
              Search your medicines
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
              aria-hidden="true"
            />
            <input
              id="patient-instructions-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search medicine or instruction..."
              className="focus-ring h-11 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-9 pl-9 text-sm text-navy-900 placeholder:text-navy-400 focus:border-emerald-500 focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="focus-ring absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-navy-400 hover:text-navy-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((category) => {
              const active = categoryFilter === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setCategoryFilter(category)}
                  aria-pressed={active}
                  className={cn(
                    'focus-ring rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer',
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50',
                  )}
                >
                  {category}
                </button>
              )
            })}

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('')
                  setCategoryFilter('All')
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Medicine Cards Grid */}
      {filteredGuides.length === 0 ? (
        <Card padding="lg" className="text-center">
          <Pill className="mx-auto h-9 w-9 text-navy-400" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-navy-900">
            No matching medicines found
          </p>
          <p className="mt-1 text-sm text-navy-500">
            Try clearing your search or selecting All categories.
          </p>
          <Button
            variant="outline"
            size="md"
            className="mt-4"
            onClick={() => {
              setSearchQuery('')
              setCategoryFilter('All')
            }}
          >
            Reset filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredGuides.map((guide) => (
            <Card
              key={guide.id}
              interactive
              padding="lg"
              onClick={() => setSelectedGuide(guide)}
              className="flex cursor-pointer flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                      <Pill className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-navy-900">
                        {guide.medicineName}{' '}
                        <span className="font-semibold text-navy-600">
                          {guide.strength}
                        </span>
                      </h2>
                      <p className="text-xs font-medium text-navy-500">
                        {guide.dosageForm} · {guide.doseAmount} ·{' '}
                        {guide.compartment}
                      </p>
                    </div>
                  </div>
                  <Badge tone="neutral">{guide.category}</Badge>
                </div>

                <p className="text-sm leading-relaxed text-navy-700">
                  {guide.purpose}
                </p>

                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 space-y-1.5">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <Utensils className="h-3.5 w-3.5 text-emerald-600" />
                    {guide.foodTiming}
                  </p>
                  <p className="text-sm font-medium text-navy-900">
                    {guide.instructions}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-navy-600">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-navy-800">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" />
                    {guide.frequency}:
                  </span>
                  <span className="tabular-nums">
                    {guide.scheduledTimes.join(' & ')}
                  </span>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5 text-xs text-navy-700">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>{guide.precautions[0]}</span>
                </div>
              </div>

              <div className="mt-5 flex justify-end border-t border-slate-100 pt-3">
                <Button
                  variant="ghost"
                  size="md"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={(event) => {
                    event.stopPropagation()
                    setSelectedGuide(guide)
                  }}
                  className="text-emerald-700 hover:bg-emerald-50"
                >
                  View Full Instructions
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <PatientMedicineDetailModal
        guide={selectedGuide}
        onClose={() => setSelectedGuide(null)}
      />
    </PageContainer>
  )
}
