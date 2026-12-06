export type AdherenceStatusTier = 'Good' | 'Needs Attention' | 'Critical'

export type DoseEventOutcome = 'Taken' | 'Missed' | 'Held'

export type DoseEventSource =
  | 'Compartment Sensor'
  | 'Caregiver Confirmed'
  | 'Window Elapsed'
  | 'Clinician Hold'

export interface ScheduledDoseSlot {
  id: string
  patientId: string
  medicineId: string
  dateIso: string
  weekIndex: number // 0..7 (8-week window)
  timeWindow: 'Morning' | 'Afternoon' | 'Evening'
  scheduledTime: string
  isFuture: boolean
}

export interface DoseEventRecord {
  id: string
  slotId: string
  patientId: string
  medicineId: string
  dateIso: string
  outcome: DoseEventOutcome
  recordedAt: string
  source: DoseEventSource
  note: string
}

export interface AdherenceSummaryMetrics {
  totalScheduledAll: number
  eligibleScheduled: number
  excludedFuture: number
  takenCount: number
  missedCount: number
  heldCount: number
  adherencePercent: number
}

export interface PatientAdherenceSummary {
  patientId: string
  patientName: string
  patientInitials: string
  boxId: string
  eligibleScheduled: number
  excludedFuture: number
  takenCount: number
  missedCount: number
  heldCount: number
  adherencePercent: number
  lastActivityLabel: string
  status: AdherenceStatusTier
}

export interface MedicineAdherenceBreakdown {
  medicineId: string
  medicineName: string
  strength: string
  category: string
  patientId: string
  patientName: string
  eligibleScheduled: number
  takenCount: number
  missedCount: number
  adherencePercent: number
}

export interface TrendPoint {
  label: string
  fullLabel: string
  adherencePercent: number
  takenCount: number
  eligibleCount: number
  missedCount: number
}

export type ReportDatePreset = '7d' | '30d' | '8w' | 'custom'
