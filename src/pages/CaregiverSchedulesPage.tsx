import { useMemo, useState } from 'react'
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  ListChecks,
  Plus,
  X,
} from 'lucide-react'
import { getLocalIsoDate, shiftIsoDate } from '../data/caregiverMockData'
import { INITIAL_MEDICINES } from '../data/medicinesMockData'
import { INITIAL_PATIENTS } from '../data/patientsMockData'
import {
  INITIAL_SCHEDULES,
  isScheduleActiveOnDate,
  shiftMonthIso,
} from '../data/schedulesMockData'
import { PageContainer } from '../components/layout/PageContainer'
import { DeleteScheduleDialog } from '../components/schedules/DeleteScheduleDialog'
import { ScheduleCalendar } from '../components/schedules/ScheduleCalendar'
import { ScheduleDetailDrawer } from '../components/schedules/ScheduleDetailDrawer'
import {
  ScheduleDirectoryTable,
  type ScheduleStatusFilter,
} from '../components/schedules/ScheduleDirectoryTable'
import { ScheduleFormModal } from '../components/schedules/ScheduleFormModal'
import { Button } from '../components/ui/Button'
import { StatCard } from '../components/ui/StatCard'
import type {
  CalendarScheduleEvent,
  CalendarViewMode,
  MedicationScheduleRecord,
  ScheduleFormValues,
} from '../types/schedule'

type FormModalState =
  | { open: false }
  | { open: true; mode: 'add'; key: string }
  | { open: true; mode: 'edit'; schedule: MedicationScheduleRecord; key: string }

export function CaregiverSchedulesPage() {
  const todayIso = useMemo(() => getLocalIsoDate(), [])
  const [schedules, setSchedules] =
    useState<MedicationScheduleRecord[]>(INITIAL_SCHEDULES)
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month')
  const [focusDate, setFocusDate] = useState<string>(todayIso)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ScheduleStatusFilter>('All')

  const [selectedDetail, setSelectedDetail] = useState<{
    scheduleId: string
    dateIso: string | null
  } | null>(null)
  const [formModal, setFormModal] = useState<FormModalState>({ open: false })
  const [deleteTarget, setDeleteTarget] =
    useState<MedicationScheduleRecord | null>(null)
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null)

  const patientMap = useMemo(
    () => new Map(INITIAL_PATIENTS.map((patient) => [patient.id, patient])),
    [],
  )
  const medicineMap = useMemo(
    () => new Map(INITIAL_MEDICINES.map((medicine) => [medicine.id, medicine])),
    [],
  )

  const selectedSchedule = useMemo(
    () =>
      selectedDetail
        ? (schedules.find((s) => s.id === selectedDetail.scheduleId) ?? null)
        : null,
    [schedules, selectedDetail],
  )

  const stats = useMemo(() => {
    const totalSchedules = schedules.length
    let scheduledToday = 0
    let completedToday = 0
    let upcomingDoses = 0

    for (const schedule of schedules) {
      if (
        schedule.status !== 'Active' ||
        !isScheduleActiveOnDate(schedule, todayIso)
      ) {
        continue
      }

      schedule.times.forEach((_, idx) => {
        scheduledToday += 1
        const outcome = schedule.todayOutcomes[idx] ?? 'Upcoming'
        if (outcome === 'Taken') completedToday += 1
        if (outcome === 'Upcoming') upcomingDoses += 1
      })
    }

    return { totalSchedules, scheduledToday, completedToday, upcomingDoses }
  }, [schedules, todayIso])

  const filteredSchedules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return schedules.filter((schedule) => {
      if (statusFilter !== 'All' && schedule.status !== statusFilter) {
        return false
      }
      if (!query) return true
      const patientName =
        patientMap.get(schedule.patientId)?.fullName.toLowerCase() ?? ''
      const medicineName =
        medicineMap.get(schedule.medicineId)?.name.toLowerCase() ?? ''
      return patientName.includes(query) || medicineName.includes(query)
    })
  }, [schedules, statusFilter, searchQuery, patientMap, medicineMap])

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== 'All'

  const handleNavigatePrev = () => {
    if (viewMode === 'month') {
      setFocusDate((prev) => shiftMonthIso(prev, -1))
    } else if (viewMode === 'week') {
      setFocusDate((prev) => shiftIsoDate(prev, -7))
    } else {
      setFocusDate((prev) => shiftIsoDate(prev, -1))
    }
  }

  const handleNavigateNext = () => {
    if (viewMode === 'month') {
      setFocusDate((prev) => shiftMonthIso(prev, 1))
    } else if (viewMode === 'week') {
      setFocusDate((prev) => shiftIsoDate(prev, 7))
    } else {
      setFocusDate((prev) => shiftIsoDate(prev, 1))
    }
  }

  const handleNavigateToday = () => {
    setFocusDate(todayIso)
  }

  const handleOpenAddModal = () => {
    setFormModal({
      open: true,
      mode: 'add',
      key: `add-sch-${Date.now()}`,
    })
  }

  const handleOpenEditModal = (schedule: MedicationScheduleRecord) => {
    setFormModal({
      open: true,
      mode: 'edit',
      schedule,
      key: `edit-sch-${schedule.id}`,
    })
  }

  const handleFormSubmit = (values: ScheduleFormValues) => {
    if (!formModal.open) return

    const patientName =
      patientMap.get(values.patientId)?.fullName ?? 'selected patient'
    const medicineName =
      medicineMap.get(values.medicineId)?.name ?? 'medicine'
    const sortedTimes = [...values.times].sort((a, b) => a.localeCompare(b))

    if (formModal.mode === 'add') {
      const newSchedule: MedicationScheduleRecord = {
        id: `sch-${Date.now()}`,
        patientId: values.patientId,
        medicineId: values.medicineId,
        doseAmount: values.doseAmount.trim(),
        frequency: values.frequency,
        times: sortedTimes,
        daysOfWeek: values.daysOfWeek,
        startDate: values.startDate,
        endDate: values.endDate,
        instructions: values.instructions.trim(),
        reminderEnabled: values.reminderEnabled,
        status: 'Active',
        todayOutcomes: sortedTimes.map(() => 'Upcoming'),
      }

      setSchedules((prev) => [newSchedule, ...prev])
      setFormModal({ open: false })
      setFeedbackBanner(
        `Scheduled ${medicineName} for ${patientName} (${values.frequency}).`,
      )
      return
    }

    const editingId = formModal.schedule.id
    setSchedules((prev) =>
      prev.map((item) => {
        if (item.id !== editingId) return item
        const nextOutcomes = sortedTimes.map(
          (_, idx) => item.todayOutcomes[idx] ?? 'Upcoming',
        )
        return {
          ...item,
          patientId: values.patientId,
          medicineId: values.medicineId,
          doseAmount: values.doseAmount.trim(),
          frequency: values.frequency,
          times: sortedTimes,
          daysOfWeek: values.daysOfWeek,
          startDate: values.startDate,
          endDate: values.endDate,
          instructions: values.instructions.trim(),
          reminderEnabled: values.reminderEnabled,
          status: values.status,
          todayOutcomes: nextOutcomes,
        }
      }),
    )
    setFormModal({ open: false })
    setFeedbackBanner(`Updated ${medicineName} schedule for ${patientName}.`)
  }

  const handleTogglePauseResume = (schedule: MedicationScheduleRecord) => {
    if (schedule.status === 'Completed') return
    const nextStatus = schedule.status === 'Active' ? 'Paused' : 'Active'
    const medicineName =
      medicineMap.get(schedule.medicineId)?.name ?? 'Schedule'

    setSchedules((prev) =>
      prev.map((item) =>
        item.id === schedule.id ? { ...item, status: nextStatus } : item,
      ),
    )
    setFeedbackBanner(`${medicineName} schedule is now ${nextStatus}.`)
  }

  const handleMarkSlotTaken = (scheduleId: string, slotIndex: number) => {
    setSchedules((prev) =>
      prev.map((item) => {
        if (item.id !== scheduleId) return item
        const nextOutcomes = item.times.map((_, idx) =>
          idx === slotIndex ? 'Taken' : (item.todayOutcomes[idx] ?? 'Upcoming'),
        )
        return { ...item, todayOutcomes: nextOutcomes }
      }),
    )
    setFeedbackBanner('Dose slot marked as Taken for today.')
  }

  const handleConfirmDelete = (schedule: MedicationScheduleRecord) => {
    const medicineName =
      medicineMap.get(schedule.medicineId)?.name ?? 'Schedule'
    setSchedules((prev) => prev.filter((item) => item.id !== schedule.id))
    if (selectedDetail?.scheduleId === schedule.id) {
      setSelectedDetail(null)
    }
    setDeleteTarget(null)
    setFeedbackBanner(`${medicineName} schedule was removed.`)
  }

  const handleSelectCalendarEvent = (event: CalendarScheduleEvent) => {
    setSelectedDetail({
      scheduleId: event.scheduleId,
      dateIso: event.dateIso,
    })
  }

  return (
    <PageContainer
      eyebrow={`Care Management · ${stats.totalSchedules} Schedules`}
      breadcrumbs={['Caregiver', 'Care Management', 'Schedules']}
      title="Medicine Schedules"
      description="Create and manage medication routines for your patients."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            leftIcon={<Calendar className="h-4 w-4 text-emerald-600" />}
            onClick={handleNavigateToday}
          >
            Today
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={handleOpenAddModal}
          >
            Add Schedule
          </Button>
        </div>
      }
    >
      {feedbackBanner && (
        <div
          role="status"
          className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            {feedbackBanner}
          </span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            aria-label="Dismiss notification"
            className="focus-ring rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Schedule Statistics */}
      <section aria-label="Schedule statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Total Schedules"
            value={stats.totalSchedules}
            supportingText="Active, paused & completed"
            trendLabel="All recurring plans"
            icon={ListChecks}
            tone="navy"
          />
          <StatCard
            label="Scheduled Today"
            value={stats.scheduledToday}
            supportingText="Active dose events today"
            trendLabel="Synced to boxes"
            icon={CalendarClock}
            tone="emerald"
          />
          <StatCard
            label="Completed Today"
            value={stats.completedToday}
            supportingText={`${stats.scheduledToday > 0 ? Math.round((stats.completedToday / stats.scheduledToday) * 100) : 0}% of today's doses`}
            trendLabel="Confirmed taken"
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Upcoming Doses"
            value={stats.upcomingDoses}
            supportingText="Remaining windows today"
            trendLabel="Reminders armed"
            icon={Clock}
            tone="amber"
          />
        </div>
      </section>

      {/* Calendar View */}
      <section aria-label="Medication calendar" className="mt-6">
        <ScheduleCalendar
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          focusDate={focusDate}
          todayIso={todayIso}
          onSelectDate={setFocusDate}
          onPrev={handleNavigatePrev}
          onNext={handleNavigateNext}
          onToday={handleNavigateToday}
          schedules={schedules}
          patientMap={patientMap}
          medicineMap={medicineMap}
          onSelectEvent={handleSelectCalendarEvent}
        />
      </section>

      {/* Schedule Directory */}
      <section aria-label="Schedule directory" className="mt-6">
        <ScheduleDirectoryTable
          schedules={filteredSchedules}
          totalCount={schedules.length}
          patientMap={patientMap}
          medicineMap={medicineMap}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            setSearchQuery('')
            setStatusFilter('All')
          }}
          onSelectSchedule={(schedule) =>
            setSelectedDetail({ scheduleId: schedule.id, dateIso: null })
          }
          onEditSchedule={handleOpenEditModal}
          onTogglePauseResume={handleTogglePauseResume}
          onRequestDelete={(schedule) => setDeleteTarget(schedule)}
        />
      </section>

      {/* Schedule Detail Drawer */}
      <ScheduleDetailDrawer
        schedule={selectedSchedule}
        patient={
          selectedSchedule
            ? (patientMap.get(selectedSchedule.patientId) ?? null)
            : null
        }
        medicine={
          selectedSchedule
            ? (medicineMap.get(selectedSchedule.medicineId) ?? null)
            : null
        }
        focusedDateIso={selectedDetail?.dateIso ?? null}
        onClose={() => setSelectedDetail(null)}
        onEdit={handleOpenEditModal}
        onTogglePauseResume={handleTogglePauseResume}
        onMarkSlotTaken={handleMarkSlotTaken}
        onDelete={(schedule) => setDeleteTarget(schedule)}
      />

      {/* Add / Edit Schedule Modal */}
      {formModal.open && (
        <ScheduleFormModal
          key={formModal.key}
          isOpen={formModal.open}
          mode={formModal.mode}
          patients={INITIAL_PATIENTS}
          medicines={INITIAL_MEDICINES}
          todayIso={todayIso}
          initialSchedule={
            formModal.mode === 'edit' ? formModal.schedule : null
          }
          onClose={() => setFormModal({ open: false })}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteScheduleDialog
        schedule={deleteTarget}
        patientName={
          deleteTarget
            ? patientMap.get(deleteTarget.patientId)?.fullName
            : undefined
        }
        medicineName={
          deleteTarget
            ? medicineMap.get(deleteTarget.medicineId)?.name
            : undefined
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </PageContainer>
  )
}
