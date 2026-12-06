import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Users,
} from 'lucide-react'
import { AdherenceChartCard } from '../components/caregiver/AdherenceChartCard'
import {
  MedicationActivityTable,
  type ActivityStatusFilter,
} from '../components/caregiver/MedicationActivityTable'
import { MissedAlertsPanel } from '../components/caregiver/MissedAlertsPanel'
import { PatientDetailModal } from '../components/caregiver/PatientDetailModal'
import { PatientOverviewList } from '../components/caregiver/PatientOverviewList'
import { PageContainer } from '../components/layout/PageContainer'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { StatCard } from '../components/ui/StatCard'
import {
  formatDisplayDate,
  getLocalIsoDate,
  getSnapshotForDate,
  PATIENT_OVERVIEW_LIST,
  shiftIsoDate,
} from '../data/caregiverMockData'
import type { PatientOverviewRecord } from '../types/caregiver'

export function CaregiverOverviewPage() {
  const todayIso = useMemo(() => getLocalIsoDate(), [])
  const [selectedDate, setSelectedDate] = useState<string>(todayIso)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ActivityStatusFilter>('All')
  const [activityPatientId, setActivityPatientId] = useState<string | null>(
    null,
  )
  const [inspectedPatient, setInspectedPatient] =
    useState<PatientOverviewRecord | null>(null)
  const [manuallyTakenByDate, setManuallyTakenByDate] = useState<
    Record<string, string[]>
  >({})
  const [acknowledgedAlertIds, setAcknowledgedAlertIds] = useState<string[]>(
    [],
  )
  const [remindedPatientIds, setRemindedPatientIds] = useState<string[]>([])

  const baseSnapshot = useMemo(
    () => getSnapshotForDate(selectedDate, todayIso),
    [selectedDate, todayIso],
  )

  const manuallyTakenIds = useMemo(
    () => manuallyTakenByDate[selectedDate] ?? [],
    [manuallyTakenByDate, selectedDate],
  )

  const resolvedActivity = useMemo(
    () =>
      baseSnapshot.activity.map((record) =>
        manuallyTakenIds.includes(record.id)
          ? {
              ...record,
              status: 'Taken' as const,
              lastUpdated: 'Marked now',
            }
          : record,
      ),
    [baseSnapshot.activity, manuallyTakenIds],
  )

  // Keep daily counters consistent with local Mark Taken actions while preserving exact defaults
  const adjustedStats = useMemo(() => {
    const manualFromMissed = baseSnapshot.activity.filter(
      (record) =>
        manuallyTakenIds.includes(record.id) && record.status === 'Missed',
    ).length

    return {
      totalPatients: baseSnapshot.totalPatients,
      dosesScheduled: baseSnapshot.dosesScheduled,
      dosesTaken: Math.min(
        baseSnapshot.dosesScheduled,
        baseSnapshot.dosesTaken + manuallyTakenIds.length,
      ),
      missedDoses: Math.max(0, baseSnapshot.missedDoses - manualFromMissed),
    }
  }, [baseSnapshot, manuallyTakenIds])

  const selectedPatientForActivity = useMemo(
    () =>
      PATIENT_OVERVIEW_LIST.find((p) => p.id === activityPatientId) ?? null,
    [activityPatientId],
  )

  const scopedActivity = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return resolvedActivity.filter((record) => {
      if (activityPatientId && record.patientId !== activityPatientId) {
        return false
      }
      if (!query) return true
      return (
        record.patientName.toLowerCase().includes(query) ||
        record.medicineName.toLowerCase().includes(query) ||
        record.compartment.toLowerCase().includes(query)
      )
    })
  }, [resolvedActivity, activityPatientId, searchQuery])

  const statusCounts = useMemo<Record<ActivityStatusFilter, number>>(
    () => ({
      All: scopedActivity.length,
      Taken: scopedActivity.filter((r) => r.status === 'Taken').length,
      Upcoming: scopedActivity.filter((r) => r.status === 'Upcoming').length,
      Missed: scopedActivity.filter((r) => r.status === 'Missed').length,
    }),
    [scopedActivity],
  )

  const filteredActivity = useMemo(() => {
    if (statusFilter === 'All') return scopedActivity
    return scopedActivity.filter((record) => record.status === statusFilter)
  }, [scopedActivity, statusFilter])

  const handleToggleMarkTaken = (recordId: string) => {
    setManuallyTakenByDate((prev) => {
      const current = prev[selectedDate] ?? []
      const exists = current.includes(recordId)
      return {
        ...prev,
        [selectedDate]: exists
          ? current.filter((id) => id !== recordId)
          : [...current, recordId],
      }
    })
  }

  const handleAcknowledgeAlert = (alertId: string) => {
    setAcknowledgedAlertIds((prev) =>
      prev.includes(alertId)
        ? prev.filter((id) => id !== alertId)
        : [...prev, alertId],
    )
  }

  const handleSelectPatientById = (patientId: string) => {
    const match = PATIENT_OVERVIEW_LIST.find((p) => p.id === patientId) ?? null
    setInspectedPatient(match)
  }

  const handleSendReminder = (patientId: string) => {
    setRemindedPatientIds((prev) =>
      prev.includes(patientId) ? prev : [...prev, patientId],
    )
  }

  const isTodaySelected = selectedDate === todayIso
  const formattedCurrentDate = formatDisplayDate(todayIso)
  const formattedSelectedDate = formatDisplayDate(selectedDate)

  return (
    <PageContainer
      eyebrow={`Today · ${formattedCurrentDate}`}
      breadcrumbs={['Caregiver', 'Clinical Monitoring', 'Overview']}
      title="Good morning, Sarah"
      description="Here's your medication care overview for today."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftIsoDate(d, -1))}
              aria-label="Previous day"
              className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-navy-600 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <label className="relative flex items-center gap-2 px-2 text-xs font-semibold text-navy-800">
              <Calendar className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span className="sr-only">Select care overview date</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => {
                  if (event.target.value) {
                    setSelectedDate(event.target.value)
                  }
                }}
                className="focus-ring rounded bg-transparent text-xs font-semibold text-navy-900 tabular-nums cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftIsoDate(d, 1))}
              aria-label="Next day"
              className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-navy-600 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {!isTodaySelected && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => setSelectedDate(todayIso)}
            >
              Today
            </Button>
          )}
        </div>
      }
    >
      {/* Selected Date Context Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-navy-600">
          <Badge tone={isTodaySelected ? 'emerald' : 'amber'} dot>
            {isTodaySelected ? 'Current Schedule' : 'Selected Date'}
          </Badge>
          <span>
            Showing medication overview for{' '}
            <strong className="font-semibold text-navy-900">
              {formattedSelectedDate}
            </strong>
          </span>
        </div>
        <span className="text-navy-500">
          Current date: <strong className="text-navy-700">{formattedCurrentDate}</strong>
        </span>
      </div>

      {/* 1. Overview Statistic Cards */}
      <section aria-label="Overview statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Total Patients"
            value={adjustedStats.totalPatients}
            supportingText="Active smart pill boxes"
            trendLabel="+2 this month"
            icon={Users}
            tone="navy"
          />
          <StatCard
            label="Doses Scheduled Today"
            value={adjustedStats.dosesScheduled}
            supportingText="Morning, afternoon & evening"
            trendLabel="4 time windows"
            icon={CalendarClock}
            tone="emerald"
          />
          <StatCard
            label="Doses Taken"
            value={adjustedStats.dosesTaken}
            supportingText={`${Math.round((adjustedStats.dosesTaken / adjustedStats.dosesScheduled) * 100)}% completed`}
            trendLabel="On-time compartments"
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Missed Doses"
            value={adjustedStats.missedDoses}
            supportingText={
              adjustedStats.missedDoses > 0
                ? 'Caregiver review needed'
                : 'Zero missed doses'
            }
            trendLabel={
              adjustedStats.missedDoses > 0
                ? `${adjustedStats.missedDoses} active alert${adjustedStats.missedDoses === 1 ? '' : 's'}`
                : 'Clear'
            }
            icon={AlertTriangle}
            tone={adjustedStats.missedDoses > 0 ? 'rose' : 'emerald'}
          />
        </div>
      </section>

      {/* 2. Adherence Chart + Missed-Dose Alerts */}
      <section
        aria-label="Medication adherence and missed-dose alerts"
        className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-12"
      >
        <div className="xl:col-span-7">
          <AdherenceChartCard
            overallAdherence={baseSnapshot.overallAdherence}
            adherenceTrend={baseSnapshot.adherenceTrend}
            weeklyData={baseSnapshot.weeklyAdherence}
          />
        </div>

        <div className="xl:col-span-5">
          <MissedAlertsPanel
            alerts={baseSnapshot.missedAlerts}
            acknowledgedIds={acknowledgedAlertIds}
            onAcknowledge={handleAcknowledgeAlert}
            onSelectPatient={handleSelectPatientById}
          />
        </div>
      </section>

      {/* 3. Today's Medication Activity + Patient Overview */}
      <section
        aria-label="Medication activity and patient overview"
        className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12"
      >
        <div className="xl:col-span-8">
          <MedicationActivityTable
            records={filteredActivity}
            allRecordsCount={resolvedActivity.length}
            statusCounts={statusCounts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            selectedPatient={selectedPatientForActivity}
            onClearPatientFilter={() => setActivityPatientId(null)}
            manuallyTakenIds={manuallyTakenIds}
            onToggleMarkTaken={handleToggleMarkTaken}
            onSelectPatient={handleSelectPatientById}
          />
        </div>

        <div className="xl:col-span-4">
          <PatientOverviewList
            patients={PATIENT_OVERVIEW_LIST}
            selectedPatientId={inspectedPatient?.id ?? activityPatientId}
            onSelectPatient={(patient) => setInspectedPatient(patient)}
          />
        </div>
      </section>

      <PatientDetailModal
        patient={inspectedPatient}
        reminderSent={
          inspectedPatient ? remindedPatientIds.includes(inspectedPatient.id) : false
        }
        isActivityFiltered={
          inspectedPatient ? activityPatientId === inspectedPatient.id : false
        }
        onClose={() => setInspectedPatient(null)}
        onFilterActivity={(patientId) =>
          setActivityPatientId((prev) => (prev === patientId ? null : patientId))
        }
        onSendReminder={handleSendReminder}
      />
    </PageContainer>
  )
}
