import { useMemo, useState, type ReactNode } from 'react'
import { getLocalIsoDate } from '../data/caregiverMockData'
import {
  buildPatientHistoricalRecords,
  INITIAL_PATIENT_TODAY_DOSES,
} from '../data/patientPortalMockData'
import type {
  PatientHistoryRecord,
  PatientTodayDose,
} from '../types/patientPortal'
import { PatientPortalContext } from './usePatientPortal'

export function PatientPortalProvider({ children }: { children: ReactNode }) {
  const todayIso = useMemo(() => getLocalIsoDate(), [])
  const [todayDoses, setTodayDoses] = useState<PatientTodayDose[]>(
    INITIAL_PATIENT_TODAY_DOSES,
  )
  const [baseHistory] = useState<PatientHistoryRecord[]>(() =>
    buildPatientHistoricalRecords(),
  )

  const markDoseAsTaken = (doseId: string) => {
    const nowTime = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date())

    setTodayDoses((prev) =>
      prev.map((dose) =>
        dose.id === doseId
          ? {
              ...dose,
              status: 'Taken',
              recordedEventLabel: 'Marked as taken by patient (local demo)',
              recordedAt: nowTime,
            }
          : dose,
      ),
    )
  }

  const historyRecords = useMemo(() => {
    const manualTodayEvents: PatientHistoryRecord[] = todayDoses
      .filter((d) =>
        d.recordedEventLabel.includes('Marked as taken by patient'),
      )
      .map((dose) => ({
        id: `live-${dose.id}`,
        dateIso: todayIso,
        dateLabel: 'Today',
        scheduledTime: dose.scheduledTime,
        medicineId: dose.medicineId,
        medicineName: dose.medicineName,
        dosage: dose.dosage,
        isFuture: false,
        scheduledWindowStatus: 'Completed Window',
        eventStatus: 'Taken',
        eventSource: 'Patient Logged (Demo)',
        recordedAt: dose.recordedAt ?? 'Logged now',
        eventNote:
          'Logged via Patient Portal confirmation (demonstration state only).',
      }))

    return [...manualTodayEvents, ...baseHistory]
  }, [todayDoses, baseHistory, todayIso])

  return (
    <PatientPortalContext.Provider
      value={{ todayDoses, historyRecords, markDoseAsTaken }}
    >
      {children}
    </PatientPortalContext.Provider>
  )
}
