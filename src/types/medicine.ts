export type DosageForm = 'Tablet' | 'Capsule' | 'Syrup'

export type MedicineStatus = 'Active' | 'Paused' | 'Completed'

export type MedicineCategory =
  | 'Cardiovascular'
  | 'Endocrine'
  | 'Anticoagulant'
  | 'Lipid Control'
  | 'Gastrointestinal'
  | 'Supplement'
  | 'Antibiotic'
  | 'Respiratory'
  | 'Urology'

export type MedicineSortOption =
  | 'name-asc'
  | 'name-desc'
  | 'start-desc'
  | 'start-asc'

export interface MedicineActivityEvent {
  id: string
  dateLabel: string
  scheduledTime: string
  status: 'Taken' | 'Upcoming' | 'Missed' | 'Skipped'
  note: string
}

export interface MedicineRecord {
  id: string
  name: string
  category: MedicineCategory
  strength: string
  dosageForm: DosageForm
  patientId: string
  doseAmount: string
  frequency: string
  scheduleSlots: string[]
  instructions: string
  startDate: string
  endDate: string
  status: MedicineStatus
  attentionReason?: string
  notes: string
  compartment: string
  recentActivity: MedicineActivityEvent[]
}

export interface MedicineFormValues {
  name: string
  category: MedicineCategory
  strength: string
  dosageForm: DosageForm
  patientId: string
  doseAmount: string
  frequency: string
  instructions: string
  startDate: string
  endDate: string
  status: MedicineStatus
  notes: string
}
