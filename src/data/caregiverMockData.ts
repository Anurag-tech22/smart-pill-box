import type {
  DailyCareSnapshot,
  PatientOverviewRecord,
  WeeklyAdherencePoint,
} from '../types/caregiver'

export function getLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + deltaDays)
  return getLocalIsoDate(date)
}

export function formatDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) return isoDate
  const date = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export const WEEKLY_ADHERENCE_SERIES: WeeklyAdherencePoint[] = [
  { day: 'Mon', fullDay: 'Monday', adherence: 94, taken: 45, scheduled: 48 },
  { day: 'Tue', fullDay: 'Tuesday', adherence: 91, taken: 44, scheduled: 48 },
  { day: 'Wed', fullDay: 'Wednesday', adherence: 89, taken: 43, scheduled: 48 },
  { day: 'Thu', fullDay: 'Thursday', adherence: 93, taken: 45, scheduled: 48 },
  { day: 'Fri', fullDay: 'Friday', adherence: 95, taken: 46, scheduled: 48 },
  { day: 'Sat', fullDay: 'Saturday', adherence: 90, taken: 43, scheduled: 48 },
  { day: 'Sun', fullDay: 'Sunday', adherence: 92, taken: 44, scheduled: 48 },
]

export const PATIENT_OVERVIEW_LIST: PatientOverviewRecord[] = [
  {
    id: 'pat-arthur',
    name: 'Arthur Jenkins',
    initials: 'AJ',
    age: 74,
    boxId: 'SPB-04',
    medicineCount: 4,
    adherenceRate: 84,
    status: 'Missed Today',
    primaryCondition: 'Hypertension & Type 2 Diabetes',
    caregiverNote: 'Missed 8:00 AM compartment window; family notified.',
    medicines: [
      'Lisinopril 10 mg',
      'Metformin 500 mg',
      'Aspirin 81 mg',
      'Vitamin D3 1000 IU',
    ],
  },
  {
    id: 'pat-margaret',
    name: 'Margaret Chen',
    initials: 'MC',
    age: 79,
    boxId: 'SPB-07',
    medicineCount: 5,
    adherenceRate: 86,
    status: 'Missed Today',
    primaryCondition: 'Atrial Fibrillation',
    caregiverNote: 'Anticoagulant window overdue; prioritize follow-up call.',
    medicines: [
      'Warfarin 5 mg',
      'Metoprolol 25 mg',
      'Atorvastatin 10 mg',
      'Omeprazole 20 mg',
      'Folic Acid 1 mg',
    ],
  },
  {
    id: 'pat-robert',
    name: 'Robert Alverez',
    initials: 'RA',
    age: 68,
    boxId: 'SPB-11',
    medicineCount: 3,
    adherenceRate: 89,
    status: 'Needs Attention',
    primaryCondition: 'Glycemic Management',
    caregiverNote: 'Occasional morning delay; prefers chime + LED alert.',
    medicines: ['Metformin 500 mg', 'Glipizide 5 mg', 'Atorvastatin 20 mg'],
  },
  {
    id: 'pat-eleanor',
    name: 'Eleanor Vance',
    initials: 'EV',
    age: 71,
    boxId: 'SPB-02',
    medicineCount: 4,
    adherenceRate: 98,
    status: 'On Track',
    primaryCondition: 'Hyperlipidemia',
    caregiverNote: 'Consistent morning and evening adherence across 14 days.',
    medicines: [
      'Atorvastatin 20 mg',
      'Losartan 50 mg',
      'Calcium 600 mg',
      'Omega-3 1000 mg',
    ],
  },
  {
    id: 'pat-david',
    name: 'David Kim',
    initials: 'DK',
    age: 66,
    boxId: 'SPB-09',
    medicineCount: 3,
    adherenceRate: 96,
    status: 'On Track',
    primaryCondition: 'Blood Pressure Support',
    caregiverNote: 'Morning compartment opened promptly within 3 minutes.',
    medicines: ['Amlodipine 5 mg', 'Hydrochlorothiazide 12.5 mg', 'Zinc 25 mg'],
  },
  {
    id: 'pat-evelyn',
    name: 'Evelyn Brooks',
    initials: 'EB',
    age: 73,
    boxId: 'SPB-05',
    medicineCount: 4,
    adherenceRate: 97,
    status: 'On Track',
    primaryCondition: 'Hypothyroidism',
    caregiverNote: 'Empty-stomach morning routine consistently followed.',
    medicines: [
      'Levothyroxine 75 mcg',
      'Bisoprolol 2.5 mg',
      'Vitamin B12 500 mcg',
      'Magnesium 200 mg',
    ],
  },
]

export const TODAY_CARE_SNAPSHOT: DailyCareSnapshot = {
  totalPatients: 12,
  dosesScheduled: 48,
  dosesTaken: 39,
  missedDoses: 3,
  overallAdherence: 92,
  adherenceTrend: '+2.4% vs last week',
  weeklyAdherence: WEEKLY_ADHERENCE_SERIES,
  activity: [
    {
      id: 'act-1',
      patientId: 'pat-arthur',
      patientName: 'Arthur Jenkins',
      medicineName: 'Lisinopril',
      dosage: '10 mg',
      compartment: 'Slot A1',
      scheduledTime: '08:00 AM',
      status: 'Missed',
      lastUpdated: '08:45 AM',
    },
    {
      id: 'act-2',
      patientId: 'pat-eleanor',
      patientName: 'Eleanor Vance',
      medicineName: 'Atorvastatin',
      dosage: '20 mg',
      compartment: 'Slot A2',
      scheduledTime: '08:00 AM',
      status: 'Taken',
      lastUpdated: '08:04 AM',
    },
    {
      id: 'act-3',
      patientId: 'pat-margaret',
      patientName: 'Margaret Chen',
      medicineName: 'Warfarin',
      dosage: '5 mg',
      compartment: 'Slot B1',
      scheduledTime: '08:30 AM',
      status: 'Missed',
      lastUpdated: '09:15 AM',
    },
    {
      id: 'act-4',
      patientId: 'pat-david',
      patientName: 'David Kim',
      medicineName: 'Amlodipine',
      dosage: '5 mg',
      compartment: 'Slot A1',
      scheduledTime: '08:30 AM',
      status: 'Taken',
      lastUpdated: '08:33 AM',
    },
    {
      id: 'act-5',
      patientId: 'pat-robert',
      patientName: 'Robert Alverez',
      medicineName: 'Metformin',
      dosage: '500 mg',
      compartment: 'Slot B2',
      scheduledTime: '09:00 AM',
      status: 'Missed',
      lastUpdated: '09:40 AM',
    },
    {
      id: 'act-6',
      patientId: 'pat-evelyn',
      patientName: 'Evelyn Brooks',
      medicineName: 'Levothyroxine',
      dosage: '75 mcg',
      compartment: 'Slot A1',
      scheduledTime: '07:30 AM',
      status: 'Taken',
      lastUpdated: '07:32 AM',
    },
    {
      id: 'act-7',
      patientId: 'pat-david',
      patientName: 'David Kim',
      medicineName: 'Hydrochlorothiazide',
      dosage: '12.5 mg',
      compartment: 'Slot C1',
      scheduledTime: '01:00 PM',
      status: 'Taken',
      lastUpdated: '01:06 PM',
    },
    {
      id: 'act-8',
      patientId: 'pat-eleanor',
      patientName: 'Eleanor Vance',
      medicineName: 'Losartan',
      dosage: '50 mg',
      compartment: 'Slot D1',
      scheduledTime: '06:00 PM',
      status: 'Upcoming',
      lastUpdated: 'Scheduled',
    },
    {
      id: 'act-9',
      patientId: 'pat-arthur',
      patientName: 'Arthur Jenkins',
      medicineName: 'Metformin',
      dosage: '500 mg',
      compartment: 'Slot D2',
      scheduledTime: '07:00 PM',
      status: 'Upcoming',
      lastUpdated: 'Scheduled',
    },
  ],
  missedAlerts: [
    {
      id: 'alert-1',
      patientId: 'pat-margaret',
      patientName: 'Margaret Chen',
      medicineName: 'Warfarin 5 mg',
      dosage: '5 mg',
      scheduledTime: '08:30 AM',
      delayLabel: 'Overdue 45 min · High-priority anticoagulant',
      severity: 'Critical',
      compartment: 'Slot B1',
    },
    {
      id: 'alert-2',
      patientId: 'pat-arthur',
      patientName: 'Arthur Jenkins',
      medicineName: 'Lisinopril 10 mg',
      dosage: '10 mg',
      scheduledTime: '08:00 AM',
      delayLabel: 'Overdue 45 min · No compartment trigger',
      severity: 'High',
      compartment: 'Slot A1',
    },
    {
      id: 'alert-3',
      patientId: 'pat-robert',
      patientName: 'Robert Alverez',
      medicineName: 'Metformin 500 mg',
      dosage: '500 mg',
      scheduledTime: '09:00 AM',
      delayLabel: 'Overdue 40 min · Morning meal window passed',
      severity: 'Moderate',
      compartment: 'Slot B2',
    },
  ],
}

export function getSnapshotForDate(
  selectedIso: string,
  todayIso: string,
): DailyCareSnapshot {
  if (selectedIso === todayIso) {
    return TODAY_CARE_SNAPSHOT
  }

  const yesterdayIso = shiftIsoDate(todayIso, -1)
  if (selectedIso === yesterdayIso) {
    return {
      totalPatients: 12,
      dosesScheduled: 48,
      dosesTaken: 44,
      missedDoses: 2,
      overallAdherence: 94,
      adherenceTrend: '+3.1% vs prior day',
      weeklyAdherence: WEEKLY_ADHERENCE_SERIES,
      activity: TODAY_CARE_SNAPSHOT.activity.map((item, idx) =>
        idx === 4
          ? { ...item, status: 'Taken', lastUpdated: '09:08 AM' }
          : item.status === 'Upcoming'
            ? { ...item, status: 'Taken', lastUpdated: '06:12 PM' }
            : item,
      ),
      missedAlerts: TODAY_CARE_SNAPSHOT.missedAlerts.slice(0, 2),
    }
  }

  // Deterministic summary for any other selected historical or future date
  const dateSeed = selectedIso
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const isFuture = selectedIso > todayIso
  if (isFuture) {
    return {
      totalPatients: 12,
      dosesScheduled: 48,
      dosesTaken: 0,
      missedDoses: 0,
      overallAdherence: 92,
      adherenceTrend: 'Planned daily schedule',
      weeklyAdherence: WEEKLY_ADHERENCE_SERIES,
      activity: TODAY_CARE_SNAPSHOT.activity.map((item) => ({
        ...item,
        status: 'Upcoming',
        lastUpdated: 'Scheduled',
      })),
      missedAlerts: [],
    }
  }

  const missed = (dateSeed % 3) + 1
  const taken = 48 - missed - 2
  const adherence = Math.round(((48 - missed) / 48) * 100)
  return {
    totalPatients: 12,
    dosesScheduled: 48,
    dosesTaken: taken,
    missedDoses: missed,
    overallAdherence: adherence,
    adherenceTrend: 'Historical daily archive',
    weeklyAdherence: WEEKLY_ADHERENCE_SERIES,
    activity: TODAY_CARE_SNAPSHOT.activity.map((item, idx) =>
      idx < missed
        ? { ...item, status: 'Missed', lastUpdated: item.lastUpdated }
        : { ...item, status: 'Taken', lastUpdated: item.scheduledTime },
    ),
    missedAlerts: TODAY_CARE_SNAPSHOT.missedAlerts.slice(0, missed),
  }
}
