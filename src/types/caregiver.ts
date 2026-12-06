export type DoseActivityStatus = 'Taken' | 'Upcoming' | 'Missed'

export type AlertSeverity = 'Critical' | 'High' | 'Moderate'

export type PatientCareStatus = 'On Track' | 'Needs Attention' | 'Missed Today'

export type StatTone = 'navy' | 'emerald' | 'amber' | 'rose'

export interface WeeklyAdherencePoint {
  day: string
  fullDay: string
  adherence: number
  taken: number
  scheduled: number
}

export interface MedicationActivityRecord {
  id: string
  patientId: string
  patientName: string
  medicineName: string
  dosage: string
  compartment: string
  scheduledTime: string
  status: DoseActivityStatus
  lastUpdated: string
}

export interface MissedDoseAlert {
  id: string
  patientId: string
  patientName: string
  medicineName: string
  dosage: string
  scheduledTime: string
  delayLabel: string
  severity: AlertSeverity
  compartment: string
}

export interface PatientOverviewRecord {
  id: string
  name: string
  initials: string
  age: number
  boxId: string
  medicineCount: number
  adherenceRate: number
  status: PatientCareStatus
  primaryCondition: string
  caregiverNote: string
  medicines: string[]
}

export interface DailyCareSnapshot {
  totalPatients: number
  dosesScheduled: number
  dosesTaken: number
  missedDoses: number
  overallAdherence: number
  adherenceTrend: string
  weeklyAdherence: WeeklyAdherencePoint[]
  activity: MedicationActivityRecord[]
  missedAlerts: MissedDoseAlert[]
}
