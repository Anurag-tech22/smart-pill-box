import { createContext, useContext } from 'react'
import type {
  PatientHistoryRecord,
  PatientTodayDose,
} from '../types/patientPortal'

export interface PatientPortalContextValue {
  todayDoses: PatientTodayDose[]
  historyRecords: PatientHistoryRecord[]
  markDoseAsTaken: (doseId: string) => void
}

export const PatientPortalContext =
  createContext<PatientPortalContextValue | null>(null)

export function usePatientPortal(): PatientPortalContextValue {
  const ctx = useContext(PatientPortalContext)
  if (!ctx) {
    throw new Error(
      'usePatientPortal must be used within a PatientPortalProvider',
    )
  }
  return ctx
}
