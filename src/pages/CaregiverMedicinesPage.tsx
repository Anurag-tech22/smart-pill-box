import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Pill,
  Plus,
  Users,
  X,
} from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { DeleteMedicineDialog } from '../components/medicines/DeleteMedicineDialog'
import {
  MedicineDirectoryTable,
  type MedicineCategoryFilter,
  type MedicineStatusFilter,
} from '../components/medicines/MedicineDirectoryTable'
import { MedicineDetailDrawer } from '../components/medicines/MedicineDetailDrawer'
import { MedicineFormModal } from '../components/medicines/MedicineFormModal'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { StatCard } from '../components/ui/StatCard'
import {
  getPatientMap,
  INITIAL_MEDICINES,
} from '../data/medicinesMockData'
import { INITIAL_PATIENTS } from '../data/patientsMockData'
import type {
  MedicineFormValues,
  MedicineRecord,
  MedicineSortOption,
} from '../types/medicine'

type FormModalState =
  | { open: false }
  | { open: true; mode: 'add'; key: string }
  | { open: true; mode: 'edit'; medicine: MedicineRecord; key: string }

function getDefaultSlotsForFrequency(frequency: string): string[] {
  switch (frequency) {
    case 'Twice daily':
    case 'Every 12 hours':
      return ['08:00 AM', '08:00 PM']
    case 'Three times daily':
      return ['08:00 AM', '02:00 PM', '08:00 PM']
    case 'Weekly':
      return ['Sunday · 08:00 AM']
    case 'As directed':
      return ['As needed']
    default:
      return ['08:00 AM']
  }
}

export function CaregiverMedicinesPage() {
  const [medicines, setMedicines] =
    useState<MedicineRecord[]>(INITIAL_MEDICINES)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<MedicineStatusFilter>('All')
  const [categoryFilter, setCategoryFilter] =
    useState<MedicineCategoryFilter>('All')
  const [sortOption, setSortOption] = useState<MedicineSortOption>('name-asc')

  const [selectedMedicineId, setSelectedMedicineId] = useState<string | null>(
    null,
  )
  const [formModal, setFormModal] = useState<FormModalState>({ open: false })
  const [deleteTarget, setDeleteTarget] = useState<MedicineRecord | null>(null)
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null)

  const patientMap = useMemo(() => getPatientMap(), [])

  const selectedMedicine = useMemo(
    () => medicines.find((m) => m.id === selectedMedicineId) ?? null,
    [medicines, selectedMedicineId],
  )

  const stats = useMemo(() => {
    const total = medicines.length
    const active = medicines.filter((m) => m.status === 'Active').length
    const patientsUsing = new Set(medicines.map((m) => m.patientId)).size
    const requiringAttention = medicines.filter(
      (m) => m.status === 'Paused',
    ).length

    return { total, active, patientsUsing, requiringAttention }
  }, [medicines])

  const filteredAndSortedMedicines = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = medicines.filter((medicine) => {
      if (statusFilter !== 'All' && medicine.status !== statusFilter) {
        return false
      }
      if (categoryFilter !== 'All' && medicine.category !== categoryFilter) {
        return false
      }
      if (!query) return true
      const patientName =
        patientMap.get(medicine.patientId)?.fullName.toLowerCase() ?? ''
      return (
        medicine.name.toLowerCase().includes(query) ||
        patientName.includes(query)
      )
    })

    return [...filtered].sort((a, b) => {
      switch (sortOption) {
        case 'name-asc':
          return a.name.localeCompare(b.name)
        case 'name-desc':
          return b.name.localeCompare(a.name)
        case 'start-desc':
          return b.startDate.localeCompare(a.startDate)
        case 'start-asc':
          return a.startDate.localeCompare(b.startDate)
      }
    })
  }, [
    medicines,
    searchQuery,
    statusFilter,
    categoryFilter,
    sortOption,
    patientMap,
  ])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    sortOption !== 'name-asc'

  const handleClearFilters = () => {
    setSearchQuery('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setSortOption('name-asc')
  }

  const handleOpenAddModal = () => {
    setFormModal({
      open: true,
      mode: 'add',
      key: `add-med-${Date.now()}`,
    })
  }

  const handleOpenEditModal = (medicine: MedicineRecord) => {
    setFormModal({
      open: true,
      mode: 'edit',
      medicine,
      key: `edit-med-${medicine.id}`,
    })
  }

  const handleFormSubmit = (values: MedicineFormValues) => {
    if (!formModal.open) return

    const trimmedName = values.name.trim()
    const patientName =
      patientMap.get(values.patientId)?.fullName ?? 'selected patient'

    if (formModal.mode === 'add') {
      const newMedicine: MedicineRecord = {
        id: `med-${Date.now()}`,
        name: trimmedName,
        category: values.category,
        strength: values.strength.trim(),
        dosageForm: values.dosageForm,
        patientId: values.patientId,
        doseAmount: values.doseAmount.trim(),
        frequency: values.frequency,
        scheduleSlots: getDefaultSlotsForFrequency(values.frequency),
        instructions: values.instructions.trim(),
        startDate: values.startDate,
        endDate: values.endDate,
        status: 'Active',
        notes: values.notes.trim(),
        compartment: values.dosageForm === 'Syrup' ? 'External Bottle' : 'Slot A3',
        recentActivity: [],
      }

      setMedicines((prev) => [newMedicine, ...prev])
      setFormModal({ open: false })
      setFeedbackBanner(
        `${newMedicine.name} (${newMedicine.strength}) was assigned to ${patientName}.`,
      )
      return
    }

    const editingId = formModal.medicine.id
    setMedicines((prev) =>
      prev.map((medicine) =>
        medicine.id === editingId
          ? {
              ...medicine,
              name: trimmedName,
              category: values.category,
              strength: values.strength.trim(),
              dosageForm: values.dosageForm,
              patientId: values.patientId,
              doseAmount: values.doseAmount.trim(),
              frequency: values.frequency,
              scheduleSlots:
                values.frequency !== medicine.frequency
                  ? getDefaultSlotsForFrequency(values.frequency)
                  : medicine.scheduleSlots,
              instructions: values.instructions.trim(),
              startDate: values.startDate,
              endDate: values.endDate,
              status: values.status,
              notes: values.notes.trim(),
            }
          : medicine,
      ),
    )
    setFormModal({ open: false })
    setFeedbackBanner(`Updated ${trimmedName} prescription details.`)
  }

  const handleTogglePauseResume = (medicine: MedicineRecord) => {
    if (medicine.status === 'Completed') return
    const nextStatus = medicine.status === 'Active' ? 'Paused' : 'Active'

    setMedicines((prev) =>
      prev.map((item) =>
        item.id === medicine.id
          ? {
              ...item,
              status: nextStatus,
              attentionReason:
                nextStatus === 'Paused'
                  ? item.attentionReason ??
                    'Paused by caregiver for prescription review.'
                  : undefined,
            }
          : item,
      ),
    )
    setFeedbackBanner(
      `${medicine.name} (${medicine.strength}) is now ${nextStatus}.`,
    )
  }

  const handleConfirmDelete = (medicine: MedicineRecord) => {
    setMedicines((prev) => prev.filter((item) => item.id !== medicine.id))
    if (selectedMedicineId === medicine.id) {
      setSelectedMedicineId(null)
    }
    setDeleteTarget(null)
    setFeedbackBanner(
      `${medicine.name} (${medicine.strength}) was removed from the directory.`,
    )
  }

  return (
    <PageContainer
      eyebrow={`Care Management · ${stats.total} Total Medicines`}
      breadcrumbs={['Caregiver', 'Care Management', 'Medicines']}
      title="Medicines"
      description="Manage medications, dosage instructions, and patient assignments."
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="navy" dot>
            {stats.total} Total Medicines
          </Badge>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={handleOpenAddModal}
          >
            Add Medicine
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

      {/* Summary Cards */}
      <section aria-label="Medicine summary statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Total Medicines"
            value={stats.total}
            supportingText="Managed prescriptions"
            trendLabel="Tablets, capsules & syrups"
            icon={Pill}
            tone="navy"
          />
          <StatCard
            label="Active Prescriptions"
            value={stats.active}
            supportingText="Currently scheduled"
            trendLabel={`${stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}% active`}
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Patients Using Medicines"
            value={stats.patientsUsing}
            supportingText="Enrolled care recipients"
            trendLabel="Synced smart boxes"
            icon={Users}
            tone="emerald"
          />
          <StatCard
            label="Medicines Requiring Attention"
            value={stats.requiringAttention}
            supportingText="Paused or pending review"
            trendLabel={
              stats.requiringAttention > 0 ? 'Review needed' : 'All clear'
            }
            icon={AlertTriangle}
            tone={stats.requiringAttention > 0 ? 'amber' : 'emerald'}
          />
        </div>
      </section>

      {/* Medicine Directory */}
      <section aria-label="Medicine directory" className="mt-6">
        <MedicineDirectoryTable
          medicines={filteredAndSortedMedicines}
          totalCount={medicines.length}
          patientMap={patientMap}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          sortOption={sortOption}
          onSortChange={setSortOption}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onSelectMedicine={(medicine) => setSelectedMedicineId(medicine.id)}
          onEditMedicine={handleOpenEditModal}
          onTogglePauseResume={handleTogglePauseResume}
          onRequestDelete={(medicine) => setDeleteTarget(medicine)}
        />
      </section>

      {/* Medicine Detail Drawer */}
      <MedicineDetailDrawer
        medicine={selectedMedicine}
        patient={
          selectedMedicine
            ? (patientMap.get(selectedMedicine.patientId) ?? null)
            : null
        }
        onClose={() => setSelectedMedicineId(null)}
        onEdit={handleOpenEditModal}
        onTogglePauseResume={handleTogglePauseResume}
        onDelete={(medicine) => setDeleteTarget(medicine)}
      />

      {/* Add / Edit Medicine Modal */}
      {formModal.open && (
        <MedicineFormModal
          key={formModal.key}
          isOpen={formModal.open}
          mode={formModal.mode}
          patients={INITIAL_PATIENTS}
          initialMedicine={formModal.mode === 'edit' ? formModal.medicine : null}
          onClose={() => setFormModal({ open: false })}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteMedicineDialog
        medicine={deleteTarget}
        patientName={
          deleteTarget
            ? patientMap.get(deleteTarget.patientId)?.fullName
            : undefined
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </PageContainer>
  )
}
