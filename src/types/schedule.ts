export type ScheduleStatus = 'Active' | 'Paused' | 'Completed'

export type ScheduleFrequency =
  | 'Once daily'
  | 'Twice daily'
  | 'Three times daily'
  | 'Custom'

export type WeekdayCode = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

export type CalendarViewMode = 'month' | 'week' | 'day'

export type DoseOutcome = 'Taken' | 'Upcoming' | 'Missed'

export type CalendarEventStatus =
  | 'Taken'
  | 'Upcoming'
  | 'Missed'
  | 'Paused'
  | 'Completed'

export interface MedicationScheduleRecord {
  id: string
  patientId: string
  medicineId: string
  doseAmount: string
  frequency: ScheduleFrequency
  times: string[]
  daysOfWeek: WeekdayCode[]
  startDate: string
  endDate: string
  instructions: string
  reminderEnabled: boolean
  status: ScheduleStatus
  todayOutcomes: DoseOutcome[]
}

export interface CalendarScheduleEvent {
  eventId: string
  scheduleId: string
  slotIndex: number
  dateIso: string
  time24: string
  timeLabel: string
  patientId: string
  patientName: string
  patientInitials: string
  medicineName: string
  medicineStrength: string
  doseAmount: string
  frequency: ScheduleFrequency
  eventStatus: CalendarEventStatus
  scheduleStatus: ScheduleStatus
}

export interface ScheduleFormValues {
  patientId: string
  medicineId: string
  doseAmount: string
  frequency: ScheduleFrequency
  times: string[]
  daysOfWeek: WeekdayCode[]
  startDate: string
  endDate: string
  instructions: string
  reminderEnabled: boolean
  status: ScheduleStatus
}
