import {
  formatShortMonthDay,
  HISTORICAL_DOSE_EVENTS,
  HISTORICAL_DOSE_SLOTS,
} from './adherenceLedgerMockData'
import { getLocalIsoDate } from './caregiverMockData'
import { INITIAL_MEDICINES } from './medicinesMockData'
import { INITIAL_PATIENTS } from './patientsMockData'
import type {
  PatientHistoryRecord,
  PatientMedicineGuide,
  PatientTodayDose,
} from '../types/patientPortal'

export const ACTIVE_DEMO_PATIENT_ID = 'pat-arthur'

export function getActiveDemoPatient() {
  return (
    INITIAL_PATIENTS.find((p) => p.id === ACTIVE_DEMO_PATIENT_ID) ??
    INITIAL_PATIENTS[0]
  )
}

// Consistent with Arthur Jenkins's todayActivity in patientsMockData & caregiverMockData
export const INITIAL_PATIENT_TODAY_DOSES: PatientTodayDose[] = [
  {
    id: 'pt-dose-1',
    medicineId: 'med-1',
    medicineName: 'Lisinopril',
    dosage: '10 mg',
    doseAmount: '1 tablet',
    compartment: 'Slot A1',
    scheduledTime: '08:00 AM',
    timeOfDay: 'Morning',
    instructions: 'Take with a full glass of water each morning.',
    foodTiming: 'With Water (Anytime)',
    status: 'Missed',
    recordedEventLabel: 'Window elapsed without compartment access',
    recordedAt: '08:45 AM',
  },
  {
    id: 'pt-dose-2',
    medicineId: 'med-aj-aspirin',
    medicineName: 'Aspirin',
    dosage: '81 mg',
    doseAmount: '1 tablet',
    compartment: 'Slot A3',
    scheduledTime: '08:00 AM',
    timeOfDay: 'Morning',
    instructions: 'Take with breakfast or a light snack to protect your stomach.',
    foodTiming: 'With Meal',
    status: 'Taken',
    recordedEventLabel: 'Compartment Slot A3 access logged',
    recordedAt: '08:11 AM',
  },
  {
    id: 'pt-dose-3',
    medicineId: 'med-aj-vitd',
    medicineName: 'Vitamin D3',
    dosage: '1000 IU',
    doseAmount: '1 capsule',
    compartment: 'Slot C1',
    scheduledTime: '01:00 PM',
    timeOfDay: 'Afternoon',
    instructions: 'Take with lunch and a glass of water.',
    foodTiming: 'With Meal',
    status: 'Taken',
    recordedEventLabel: 'Compartment Slot C1 access logged',
    recordedAt: '01:04 PM',
  },
  {
    id: 'pt-dose-4',
    medicineId: 'med-2',
    medicineName: 'Metformin',
    dosage: '500 mg',
    doseAmount: '1 tablet',
    compartment: 'Slot D2',
    scheduledTime: '07:00 PM',
    timeOfDay: 'Evening',
    instructions: 'Take immediately with your evening dinner.',
    foodTiming: 'With Meal',
    status: 'Upcoming',
    recordedEventLabel: 'Scheduled window not yet reached',
  },
]

// Consistent with Arthur Jenkins's 4 assigned medicines (patientsMockData & medicinesMockData)
export const PATIENT_MEDICINE_GUIDES: PatientMedicineGuide[] = [
  {
    id: 'med-1',
    medicineName: 'Lisinopril',
    strength: '10 mg',
    dosageForm: 'Tablet',
    category: 'Cardiovascular',
    compartment: 'Slot A1',
    purpose: 'Demonstration blood pressure and heart support medication.',
    doseAmount: '1 tablet',
    foodTiming: 'With Water (Anytime)',
    foodDetails: 'May be taken with or without food at the same time daily.',
    instructions:
      INITIAL_MEDICINES.find((m) => m.id === 'med-1')?.instructions ??
      'Take with a full glass of water each morning.',
    frequency: 'Once daily',
    scheduledTimes: ['08:00 AM'],
    precautions: [
      'Stand up slowly from bed or chairs if you feel lightheaded.',
      'Do not double your next dose if a morning window is missed.',
      'Contact your care coordinator if a persistent dry cough develops.',
    ],
    notes:
      'Demonstration guidance only — consult your doctor or pharmacist before making any changes.',
  },
  {
    id: 'med-2',
    medicineName: 'Metformin',
    strength: '500 mg',
    dosageForm: 'Tablet',
    category: 'Endocrine',
    compartment: 'Slot D2',
    purpose: 'Demonstration daily blood sugar management medication.',
    doseAmount: '1 tablet',
    foodTiming: 'With Meal',
    foodDetails: 'Take immediately with breakfast or evening dinner.',
    instructions:
      INITIAL_MEDICINES.find((m) => m.id === 'med-2')?.instructions ??
      'Take immediately with breakfast and evening dinner.',
    frequency: 'Twice daily',
    scheduledTimes: ['08:00 AM', '07:00 PM'],
    precautions: [
      'Avoid taking on an empty stomach to help prevent stomach upset.',
      'Swallow the tablet whole with water.',
      'Stay well hydrated throughout the day.',
    ],
    notes:
      'Demonstration guidance only — ask your healthcare provider what to do if a meal is skipped.',
  },
  {
    id: 'med-aj-aspirin',
    medicineName: 'Aspirin',
    strength: '81 mg',
    dosageForm: 'Tablet',
    category: 'Cardiovascular',
    compartment: 'Slot A3',
    purpose: 'Demonstration low-dose daily cardiovascular maintenance tablet.',
    doseAmount: '1 tablet',
    foodTiming: 'With Meal',
    foodDetails: 'Take after or alongside morning food to reduce stomach irritation.',
    instructions: 'Take 1 low-dose tablet with breakfast and water.',
    frequency: 'Once daily',
    scheduledTimes: ['08:00 AM'],
    precautions: [
      'Let your caregiver know if you notice unusual bruising or stomach discomfort.',
      'Avoid combining with other pain relievers unless approved by your clinician.',
    ],
    notes: 'Demonstration guidance only — verify with your doctor before stopping.',
  },
  {
    id: 'med-aj-vitd',
    medicineName: 'Vitamin D3',
    strength: '1000 IU',
    dosageForm: 'Capsule',
    category: 'Supplement',
    compartment: 'Slot C1',
    purpose: 'Demonstration daily bone health and nutritional supplement.',
    doseAmount: '1 capsule',
    foodTiming: 'With Meal',
    foodDetails: 'Take with lunch containing healthy food for best absorption.',
    instructions: 'Take 1 softgel capsule after your midday meal.',
    frequency: 'Once daily',
    scheduledTimes: ['01:00 PM'],
    precautions: [
      'Keep stored in its dry smart box compartment away from heat.',
      'Do not exceed one capsule daily unless instructed.',
    ],
    notes: 'Demonstration guidance only — review supplements during clinic visits.',
  },
]

export function buildPatientHistoricalRecords(): PatientHistoryRecord[] {
  const todayIso = getLocalIsoDate()
  const eventsBySlotId = new Map(
    HISTORICAL_DOSE_EVENTS.map((event) => [event.slotId, event]),
  )
  const medicineMap = new Map(INITIAL_MEDICINES.map((med) => [med.id, med]))

  const patientSlots = HISTORICAL_DOSE_SLOTS.filter(
    (slot) => slot.patientId === ACTIVE_DEMO_PATIENT_ID,
  )

  return patientSlots
    .map((slot) => {
      const med = medicineMap.get(slot.medicineId)
      const event = eventsBySlotId.get(slot.id)
      const dateLabel =
        slot.dateIso === todayIso
          ? 'Today'
          : formatShortMonthDay(slot.dateIso)

      if (slot.isFuture) {
        return {
          id: slot.id,
          dateIso: slot.dateIso,
          dateLabel,
          scheduledTime: slot.scheduledTime,
          medicineId: slot.medicineId,
          medicineName: med?.name ?? 'Medicine',
          dosage: med?.strength ?? '',
          isFuture: true,
          scheduledWindowStatus: 'Future Window' as const,
          eventStatus: 'Upcoming' as const,
          eventSource: 'Scheduled Future Slot',
          recordedAt: 'Not yet due',
          eventNote:
            'Upcoming scheduled dose window (excluded from adherence calculation).',
        }
      }

      return {
        id: slot.id,
        dateIso: slot.dateIso,
        dateLabel,
        scheduledTime: slot.scheduledTime,
        medicineId: slot.medicineId,
        medicineName: med?.name ?? 'Medicine',
        dosage: med?.strength ?? '',
        isFuture: false,
        scheduledWindowStatus: 'Completed Window' as const,
        eventStatus: event?.outcome ?? ('Missed' as const),
        eventSource: event?.source ?? 'Window Elapsed',
        recordedAt: event?.recordedAt ?? slot.scheduledTime,
        eventNote:
          event?.note ??
          'Scheduled window elapsed without recorded compartment access.',
      }
    })
    .sort((a, b) => {
      if (a.dateIso !== b.dateIso) {
        return b.dateIso.localeCompare(a.dateIso)
      }
      return b.scheduledTime.localeCompare(a.scheduledTime)
    })
}
