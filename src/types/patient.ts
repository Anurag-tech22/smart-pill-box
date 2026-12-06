export type PatientStatus = 'Active' | 'Needs Attention' | 'Inactive'

export type PatientGender = 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say'

export type PatientSortOption =
  | 'name-asc'
  | 'name-desc'
  | 'adherence-desc'
  | 'adherence-asc'

export interface AssignedMedicineItem {
  id: string
  name: string
  dosage: string
  schedule: string
  compartment: string
}

export interface PatientDoseActivityItem {
  id: string
  medicineName: string
  scheduledTime: string
  status: 'Taken' | 'Upcoming' | 'Missed'
  updatedAt: string
}

export interface PatientMissedDoseItem {
  id: string
  medicineName: string
  dateLabel: string
  scheduledTime: string
  reason: string
}

export interface PatientRecord {
  id: string
  fullName: string
  initials: string
  age: number
  gender: PatientGender
  contactNumber: string
  email: string
  address: string
  emergencyContact: string
  notes: string
  boxId: string
  adherenceRate: number
  status: PatientStatus
  assignedMedicines: AssignedMedicineItem[]
  todayActivity: PatientDoseActivityItem[]
  recentMissedDoses: PatientMissedDoseItem[]
}

export interface PatientFormValues {
  fullName: string
  age: string
  gender: PatientGender
  contactNumber: string
  email: string
  address: string
  emergencyContact: string
  notes: string
  status: PatientStatus
}
