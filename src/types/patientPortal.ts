export type PatientDoseStatus = 'Taken' | 'Upcoming' | 'Missed' | 'Held'

export type FoodTimingRule =
  | 'With Meal'
  | 'Before Meal'
  | 'After Meal'
  | 'With Water (Anytime)'

export interface PatientTodayDose {
  id: string
  medicineId: string
  medicineName: string
  dosage: string
  doseAmount: string
  compartment: string
  scheduledTime: string
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening'
  instructions: string
  foodTiming: FoodTimingRule
  status: 'Taken' | 'Upcoming' | 'Missed'
  recordedEventLabel: string
  recordedAt?: string
}

export interface PatientMedicineGuide {
  id: string
  medicineName: string
  strength: string
  dosageForm: 'Tablet' | 'Capsule' | 'Syrup'
  category: string
  compartment: string
  purpose: string
  doseAmount: string
  foodTiming: FoodTimingRule
  foodDetails: string
  instructions: string
  frequency: string
  scheduledTimes: string[]
  precautions: string[]
  notes: string
}

export interface PatientHistoryRecord {
  id: string
  dateIso: string
  dateLabel: string
  scheduledTime: string
  medicineId: string
  medicineName: string
  dosage: string
  isFuture: boolean
  scheduledWindowStatus: 'Completed Window' | 'Future Window'
  eventStatus: PatientDoseStatus
  eventSource: string
  recordedAt: string
  eventNote: string
}
