import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { DeletePatientDialog } from '../components/patients/DeletePatientDialog'
import {
  PatientDirectoryTable,
  type PatientStatusFilter,
} from '../components/patients/PatientDirectoryTable'
import { PatientDetailDrawer } from '../components/patients/PatientDetailDrawer'
import { PatientFormModal } from '../components/patients/PatientFormModal'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { StatCard } from '../components/ui/StatCard'
import {
  computeInitials,
  INITIAL_PATIENTS,
} from '../data/patientsMockData'
import type {
  PatientFormValues,
  PatientRecord,
  PatientSortOption,
} from '../types/patient'

type FormModalState =
  | { open: false }
  | { open: true; mode: 'add'; key: string }
  | { open: true; mode: 'edit'; patient: PatientRecord; key: string }

export function CaregiverPatientsPage() {
  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<PatientStatusFilter>('All')
  const [sortOption, setSortOption] = useState<PatientSortOption>('name-asc')

  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null,
  )
  const [formModal, setFormModal] = useState<FormModalState>({ open: false })
  const [deleteTarget, setDeleteTarget] = useState<PatientRecord | null>(null)
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null)

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) ?? null,
    [patients, selectedPatientId],
  )

  const stats = useMemo(() => {
    const total = patients.length
    const active = patients.filter((p) => p.status === 'Active').length
    const needsAttention = patients.filter(
      (p) => p.status === 'Needs Attention',
    ).length
    const avgAdherence =
      total === 0
        ? 0
        : Math.round(
            patients.reduce((sum, p) => sum + p.adherenceRate, 0) / total,
          )

    return { total, active, needsAttention, avgAdherence }
  }, [patients])

  const filteredAndSortedPatients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = patients.filter((patient) => {
      if (statusFilter !== 'All' && patient.status !== statusFilter) {
        return false
      }
      if (!query) return true
      return patient.fullName.toLowerCase().includes(query)
    })

    return [...filtered].sort((a, b) => {
      switch (sortOption) {
        case 'name-asc':
          return a.fullName.localeCompare(b.fullName)
        case 'name-desc':
          return b.fullName.localeCompare(a.fullName)
        case 'adherence-desc':
          return b.adherenceRate - a.adherenceRate
        case 'adherence-asc':
          return a.adherenceRate - b.adherenceRate
      }
    })
  }, [patients, searchQuery, statusFilter, sortOption])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'All' ||
    sortOption !== 'name-asc'

  const handleClearFilters = () => {
    setSearchQuery('')
    setStatusFilter('All')
    setSortOption('name-asc')
  }

  const handleOpenAddModal = () => {
    setFormModal({
      open: true,
      mode: 'add',
      key: `add-${Date.now()}`,
    })
  }

  const handleOpenEditModal = (patient: PatientRecord) => {
    setFormModal({
      open: true,
      mode: 'edit',
      patient,
      key: `edit-${patient.id}`,
    })
  }

  const handleFormSubmit = (values: PatientFormValues) => {
    if (!formModal.open) return

    const trimmedName = values.fullName.trim()
    const parsedAge = Number(values.age)

    if (formModal.mode === 'add') {
      const maxBoxNum = patients.reduce((max, p) => {
        const parsed = Number.parseInt(p.boxId.replace(/\D/g, ''), 10)
        return Number.isNaN(parsed) ? max : Math.max(max, parsed)
      }, 0)
      const nextBoxNumber = String(maxBoxNum + 1).padStart(2, '0')
      const newPatient: PatientRecord = {
        id: `pat-${Date.now()}`,
        fullName: trimmedName,
        initials: computeInitials(trimmedName),
        age: parsedAge,
        gender: values.gender,
        contactNumber: values.contactNumber.trim(),
        email: values.email.trim(),
        address: values.address.trim(),
        emergencyContact: values.emergencyContact.trim(),
        notes: values.notes.trim(),
        boxId: `SPB-${nextBoxNumber}`,
        adherenceRate: 100,
        status: 'Active',
        assignedMedicines: [],
        todayActivity: [],
        recentMissedDoses: [],
      }

      setPatients((prev) => [newPatient, ...prev])
      setFormModal({ open: false })
      setFeedbackBanner(`${newPatient.fullName} was added to the patient directory.`)
      return
    }

    const editingId = formModal.patient.id
    setPatients((prev) =>
      prev.map((patient) =>
        patient.id === editingId
          ? {
              ...patient,
              fullName: trimmedName,
              initials: computeInitials(trimmedName),
              age: parsedAge,
              gender: values.gender,
              contactNumber: values.contactNumber.trim(),
              email: values.email.trim(),
              address: values.address.trim(),
              emergencyContact: values.emergencyContact.trim(),
              notes: values.notes.trim(),
              status: values.status,
            }
          : patient,
      ),
    )
    setFormModal({ open: false })
    setFeedbackBanner(`Updated profile details for ${trimmedName}.`)
  }

  const handleConfirmDelete = (patient: PatientRecord) => {
    setPatients((prev) => prev.filter((item) => item.id !== patient.id))
    if (selectedPatientId === patient.id) {
      setSelectedPatientId(null)
    }
    setDeleteTarget(null)
    setFeedbackBanner(`${patient.fullName} was removed from the directory.`)
  }

  return (
    <PageContainer
      eyebrow={`Care Management · ${stats.total} Total Patients`}
      breadcrumbs={['Caregiver', 'Care Management', 'Patients']}
      title="Patients"
      description="Manage patients and monitor their medication adherence."
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="navy" dot>
            {stats.total} Total Patients
          </Badge>
          <Button
            variant="primary"
            size="md"
            leftIcon={<UserPlus className="h-4 w-4" />}
            onClick={handleOpenAddModal}
          >
            Add Patient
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

      {/* Patient statistics */}
      <section aria-label="Patient statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Total Patients"
            value={stats.total}
            supportingText="Enrolled in smart pill care"
            trendLabel="All compartments"
            icon={Users}
            tone="navy"
          />
          <StatCard
            label="Active Patients"
            value={stats.active}
            supportingText="Routine monitoring enabled"
            trendLabel={`${stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}% of panel`}
            icon={UserCheck}
            tone="emerald"
          />
          <StatCard
            label="Needs Attention"
            value={stats.needsAttention}
            supportingText="Missed or low adherence"
            trendLabel={
              stats.needsAttention > 0 ? 'Caregiver follow-up' : 'All on track'
            }
            icon={AlertTriangle}
            tone={stats.needsAttention > 0 ? 'amber' : 'emerald'}
          />
          <StatCard
            label="Average Adherence"
            value={`${stats.avgAdherence}%`}
            supportingText="Across enrolled patients"
            trendLabel="Target 90%+"
            icon={Activity}
            tone="emerald"
          />
        </div>
      </section>

      {/* Patient Directory */}
      <section aria-label="Patient directory" className="mt-6">
        <PatientDirectoryTable
          patients={filteredAndSortedPatients}
          totalCount={patients.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sortOption={sortOption}
          onSortChange={setSortOption}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onSelectPatient={(patient) => setSelectedPatientId(patient.id)}
          onEditPatient={handleOpenEditModal}
          onRequestDelete={(patient) => setDeleteTarget(patient)}
        />
      </section>

      {/* Patient Detail Drawer */}
      <PatientDetailDrawer
        patient={selectedPatient}
        onClose={() => setSelectedPatientId(null)}
        onEdit={(patient) => handleOpenEditModal(patient)}
        onDelete={(patient) => setDeleteTarget(patient)}
      />

      {/* Add / Edit Patient Modal */}
      {formModal.open && (
        <PatientFormModal
          key={formModal.key}
          isOpen={formModal.open}
          mode={formModal.mode}
          initialPatient={formModal.mode === 'edit' ? formModal.patient : null}
          onClose={() => setFormModal({ open: false })}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeletePatientDialog
        patient={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </PageContainer>
  )
}
