import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  ListChecks,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AdherenceAnalyticsGrid } from '../components/adherence/AdherenceAnalyticsGrid'
import { PatientAdherenceDrawer } from '../components/adherence/PatientAdherenceDrawer'
import {
  PatientAdherenceTable,
  type AdherenceSortOption,
  type AdherenceStatusFilter,
} from '../components/adherence/PatientAdherenceTable'
import { PageContainer } from '../components/layout/PageContainer'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { StatCard } from '../components/ui/StatCard'
import {
  computeAdherenceSummary,
  computeDailyTrendLast7Days,
  computeMedicineAdherenceRows,
  computePatientAdherenceSummaries,
  computeWeeklyTrendLast8Weeks,
  HISTORICAL_DOSE_EVENTS,
  HISTORICAL_DOSE_SLOTS,
} from '../data/adherenceLedgerMockData'
import { getLocalIsoDate } from '../data/caregiverMockData'
import { INITIAL_MEDICINES } from '../data/medicinesMockData'

export function CaregiverAdherencePage() {
  const navigate = useNavigate()
  const todayIso = useMemo(() => getLocalIsoDate(), [])

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<AdherenceStatusFilter>('All')
  const [sortOption, setSortOption] =
    useState<AdherenceSortOption>('adherence-asc')
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null,
  )

  const eventsBySlotId = useMemo(
    () => new Map(HISTORICAL_DOSE_EVENTS.map((ev) => [ev.slotId, ev])),
    [],
  )
  const medicineMap = useMemo(
    () => new Map(INITIAL_MEDICINES.map((med) => [med.id, med])),
    [],
  )

  const summary = useMemo(
    () => computeAdherenceSummary(HISTORICAL_DOSE_SLOTS, eventsBySlotId),
    [eventsBySlotId],
  )

  const patientSummaries = useMemo(
    () =>
      computePatientAdherenceSummaries(HISTORICAL_DOSE_SLOTS, eventsBySlotId),
    [eventsBySlotId],
  )

  const dailyTrend = useMemo(
    () =>
      computeDailyTrendLast7Days(
        todayIso,
        HISTORICAL_DOSE_SLOTS,
        eventsBySlotId,
      ),
    [todayIso, eventsBySlotId],
  )

  const weeklyTrend = useMemo(
    () =>
      computeWeeklyTrendLast8Weeks(
        todayIso,
        HISTORICAL_DOSE_SLOTS,
        eventsBySlotId,
      ),
    [todayIso, eventsBySlotId],
  )

  const filteredPatients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const filtered = patientSummaries.filter((row) => {
      if (statusFilter !== 'All' && row.status !== statusFilter) return false
      if (!query) return true
      return row.patientName.toLowerCase().includes(query)
    })

    return [...filtered].sort((a, b) => {
      switch (sortOption) {
        case 'adherence-asc':
          return a.adherencePercent - b.adherencePercent
        case 'adherence-desc':
          return b.adherencePercent - a.adherencePercent
        case 'missed-desc':
          return b.missedCount - a.missedCount
        case 'name-asc':
          return a.patientName.localeCompare(b.patientName)
      }
    })
  }, [patientSummaries, searchQuery, statusFilter, sortOption])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'All' ||
    sortOption !== 'adherence-asc'

  // Selected Patient Detail Drawer Data
  const selectedPatientSummary = useMemo(
    () =>
      patientSummaries.find((p) => p.patientId === selectedPatientId) ?? null,
    [patientSummaries, selectedPatientId],
  )

  const selectedMedicineBreakdown = useMemo(() => {
    if (!selectedPatientId) return []
    const patientSlots = HISTORICAL_DOSE_SLOTS.filter(
      (slot) => slot.patientId === selectedPatientId,
    )
    return computeMedicineAdherenceRows(patientSlots, eventsBySlotId)
  }, [selectedPatientId, eventsBySlotId])

  const selectedRecentEvents = useMemo(() => {
    if (!selectedPatientId) return []
    return [...HISTORICAL_DOSE_EVENTS]
      .filter((ev) => ev.patientId === selectedPatientId)
      .sort((a, b) => b.dateIso.localeCompare(a.dateIso))
      .slice(0, 6)
  }, [selectedPatientId])

  const selectedMissedEvents = useMemo(() => {
    if (!selectedPatientId) return []
    return [...HISTORICAL_DOSE_EVENTS]
      .filter(
        (ev) => ev.patientId === selectedPatientId && ev.outcome === 'Missed',
      )
      .sort((a, b) => b.dateIso.localeCompare(a.dateIso))
  }, [selectedPatientId])

  const selectedDailyTimeline = useMemo(() => {
    if (!selectedPatientId) return []
    const patientSlots = HISTORICAL_DOSE_SLOTS.filter(
      (slot) => slot.patientId === selectedPatientId,
    )
    return computeDailyTrendLast7Days(todayIso, patientSlots, eventsBySlotId)
  }, [selectedPatientId, todayIso, eventsBySlotId])

  return (
    <PageContainer
      eyebrow="Insights · Demonstration Historical Data"
      breadcrumbs={['Caregiver', 'Insights', 'Adherence Tracking']}
      title="Adherence Tracking"
      description="Monitor medication adherence and identify patients who need attention."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone="emerald" dot>
            Demonstration Data
          </Badge>
          <Button
            variant="outline"
            size="md"
            leftIcon={<FileText className="h-4 w-4 text-emerald-600" />}
            onClick={() => navigate('/caregiver/reports')}
          >
            Open Reports
          </Button>
        </div>
      }
    >
      {/* Accuracy & Demonstration Notice */}
      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-navy-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <p>
          <strong className="font-semibold text-navy-900">
            Demonstration Data & Calculation Basis:
          </strong>{' '}
          Scheduled doses are tracked separately from recorded dose events.
          Adherence equals recorded taken events divided by eligible scheduled
          doses ({summary.excludedFuture} future upcoming windows excluded).
          Compartment sensor triggers log box access and do not prove ingestion.
        </p>
      </div>

      {/* Summary Cards */}
      <section aria-label="Adherence summary cards">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Overall Adherence"
            value={`${summary.adherencePercent}%`}
            supportingText="Taken ÷ eligible scheduled doses"
            trendLabel="Future doses excluded"
            icon={Activity}
            tone="emerald"
          />
          <StatCard
            label="Total Doses"
            value={summary.eligibleScheduled.toLocaleString()}
            supportingText="Eligible scheduled windows"
            trendLabel={`${summary.excludedFuture} upcoming excluded`}
            icon={ListChecks}
            tone="navy"
          />
          <StatCard
            label="Doses Taken"
            value={summary.takenCount.toLocaleString()}
            supportingText="Recorded sensor & caregiver events"
            trendLabel={`${summary.heldCount} clinician holds`}
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Missed Doses"
            value={summary.missedCount.toLocaleString()}
            supportingText="Elapsed windows without access"
            trendLabel="Requires review"
            icon={AlertTriangle}
            tone="rose"
          />
        </div>
      </section>

      {/* Interactive Recharts Analytics */}
      <section aria-label="Adherence analytics charts" className="mt-6">
        <AdherenceAnalyticsGrid
          summary={summary}
          dailyTrend={dailyTrend}
          weeklyTrend={weeklyTrend}
          patientSummaries={patientSummaries}
          onSelectPatientId={(id) => setSelectedPatientId(id)}
        />
      </section>

      {/* Patient Adherence Table */}
      <section aria-label="Patient adherence directory" className="mt-6">
        <PatientAdherenceTable
          rows={filteredPatients}
          totalCount={patientSummaries.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sortOption={sortOption}
          onSortChange={setSortOption}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            setSearchQuery('')
            setStatusFilter('All')
            setSortOption('adherence-asc')
          }}
          onSelectPatient={(row) => setSelectedPatientId(row.patientId)}
        />
      </section>

      {/* Patient Adherence Details Drawer */}
      <PatientAdherenceDrawer
        patientSummary={selectedPatientSummary}
        medicineBreakdown={selectedMedicineBreakdown}
        recentEvents={selectedRecentEvents}
        missedEvents={selectedMissedEvents}
        dailyTimeline={selectedDailyTimeline}
        medicineMap={medicineMap}
        onClose={() => setSelectedPatientId(null)}
      />
    </PageContainer>
  )
}
