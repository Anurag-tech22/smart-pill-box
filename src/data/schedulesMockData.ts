import type {
  CalendarEventStatus,
  CalendarScheduleEvent,
  MedicationScheduleRecord,
  WeekdayCode,
} from '../types/schedule'
import type { MedicineRecord } from '../types/medicine'
import type { PatientRecord } from '../types/patient'

export const ALL_WEEKDAYS: WeekdayCode[] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
]

export const WEEKDAY_WORKDAYS: WeekdayCode[] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
]

export function getWeekdayCodeFromIso(isoDate: string): WeekdayCode {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const jsDay = date.getDay() // 0 Sun .. 6 Sat
  const map: WeekdayCode[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return map[jsDay]
}

export function formatTime24To12(time24: string): string {
  const [hourStr, minStr] = time24.split(':')
  const hourNum = Number(hourStr)
  const minuteNum = Number(minStr)
  if (Number.isNaN(hourNum) || Number.isNaN(minuteNum)) return time24
  const period = hourNum >= 12 ? 'PM' : 'AM'
  const hour12 = hourNum % 12 === 0 ? 12 : hourNum % 12
  return `${String(hour12).padStart(2, '0')}:${String(minuteNum).padStart(2, '0')} ${period}`
}

export function formatDaysSummary(days: WeekdayCode[]): string {
  if (days.length === 7) return 'Every day'
  if (
    days.length === 5 &&
    WEEKDAY_WORKDAYS.every((weekday) => days.includes(weekday))
  ) {
    return 'Mon–Fri'
  }
  return days.join(', ')
}

export function getMonthGridDates(anchorIso: string): string[] {
  const [year, month] = anchorIso.split('-').map(Number)
  const firstOfMonth = new Date(year, month - 1, 1)
  const jsDay = firstOfMonth.getDay() // 0 Sun .. 6 Sat
  const mondayOffset = jsDay === 0 ? 6 : jsDay - 1
  const gridStart = new Date(year, month - 1, 1 - mondayOffset)

  const dates: string[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    )
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    dates.push(`${y}-${m}-${day}`)
  }
  return dates
}

export function getWeekDates(anchorIso: string): string[] {
  const [year, month, day] = anchorIso.split('-').map(Number)
  const anchor = new Date(year, month - 1, day)
  const jsDay = anchor.getDay()
  const mondayOffset = jsDay === 0 ? 6 : jsDay - 1
  const monday = new Date(year, month - 1, day - mondayOffset)

  const dates: string[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + i,
    )
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    dates.push(`${y}-${m}-${dd}`)
  }
  return dates
}

export function shiftMonthIso(isoDate: string, deltaMonths: number): string {
  const [year, month] = isoDate.split('-').map(Number)
  const d = new Date(year, month - 1 + deltaMonths, 1)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}-01`
}

export function isScheduleActiveOnDate(
  schedule: MedicationScheduleRecord,
  dateIso: string,
): boolean {
  if (dateIso < schedule.startDate || dateIso > schedule.endDate) {
    return false
  }
  const weekday = getWeekdayCodeFromIso(dateIso)
  return schedule.daysOfWeek.includes(weekday)
}

export function buildCalendarEventsForDate(
  dateIso: string,
  todayIso: string,
  schedules: MedicationScheduleRecord[],
  patientMap: Map<string, PatientRecord>,
  medicineMap: Map<string, MedicineRecord>,
): CalendarScheduleEvent[] {
  const events: CalendarScheduleEvent[] = []

  for (const schedule of schedules) {
    if (!isScheduleActiveOnDate(schedule, dateIso)) continue

    const patient = patientMap.get(schedule.patientId)
    const medicine = medicineMap.get(schedule.medicineId)
    if (!patient || !medicine) continue

    schedule.times.forEach((time24, slotIndex) => {
      let eventStatus: CalendarEventStatus
      if (schedule.status === 'Paused') {
        eventStatus = 'Paused'
      } else if (schedule.status === 'Completed') {
        eventStatus = 'Completed'
      } else if (dateIso === todayIso) {
        eventStatus = schedule.todayOutcomes[slotIndex] ?? 'Upcoming'
      } else if (dateIso < todayIso) {
        eventStatus = 'Taken'
      } else {
        eventStatus = 'Upcoming'
      }

      events.push({
        eventId: `${schedule.id}-${dateIso}-${slotIndex}`,
        scheduleId: schedule.id,
        slotIndex,
        dateIso,
        time24,
        timeLabel: formatTime24To12(time24),
        patientId: patient.id,
        patientName: patient.fullName,
        patientInitials: patient.initials,
        medicineName: medicine.name,
        medicineStrength: medicine.strength,
        doseAmount: schedule.doseAmount,
        frequency: schedule.frequency,
        eventStatus,
        scheduleStatus: schedule.status,
      })
    })
  }

  return events.sort((a, b) => a.time24.localeCompare(b.time24))
}

export const INITIAL_SCHEDULES: MedicationScheduleRecord[] = [
  // 3 Completed schedules
  {
    id: 'sch-1',
    patientId: 'pat-evelyn',
    medicineId: 'med-10',
    doseAmount: '1 capsule',
    frequency: 'Three times daily',
    times: ['08:00', '14:00', '20:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-11-10',
    endDate: '2026-11-20',
    instructions: 'Completed 10-day respiratory antibiotic routine.',
    reminderEnabled: false,
    status: 'Completed',
    todayOutcomes: ['Taken', 'Taken', 'Taken'],
  },
  {
    id: 'sch-2',
    patientId: 'pat-walter',
    medicineId: 'med-18',
    doseAmount: '10 ml',
    frequency: 'Twice daily',
    times: ['09:00', '21:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-11-18',
    endDate: '2026-11-28',
    instructions: 'Take with warm water; course completed.',
    reminderEnabled: false,
    status: 'Completed',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-3',
    patientId: 'pat-grace',
    medicineId: 'med-24',
    doseAmount: '1 tablet',
    frequency: 'Once daily',
    times: ['12:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-11-04',
    endDate: '2026-11-09',
    instructions: '5-day Z-pak treatment completed.',
    reminderEnabled: false,
    status: 'Completed',
    todayOutcomes: ['Taken'],
  },

  // 3 Paused schedules
  {
    id: 'sch-4',
    patientId: 'pat-margaret',
    medicineId: 'med-3',
    doseAmount: '1 tablet',
    frequency: 'Once daily',
    times: ['08:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-09-05',
    endDate: '2027-03-05',
    instructions: 'Paused pending clinic INR confirmation.',
    reminderEnabled: false,
    status: 'Paused',
    todayOutcomes: ['Missed'],
  },
  {
    id: 'sch-5',
    patientId: 'pat-robert',
    medicineId: 'med-11',
    doseAmount: '1 tablet',
    frequency: 'Once daily',
    times: ['09:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-09-22',
    endDate: '2027-03-22',
    instructions: 'Paused while adjusting morning meal timing.',
    reminderEnabled: false,
    status: 'Paused',
    todayOutcomes: ['Missed'],
  },
  {
    id: 'sch-6',
    patientId: 'pat-clara',
    medicineId: 'med-15',
    doseAmount: '1 tablet',
    frequency: 'Once daily',
    times: ['14:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-08',
    endDate: '2027-01-08',
    instructions: 'Hold active pending afternoon potassium check.',
    reminderEnabled: false,
    status: 'Paused',
    todayOutcomes: ['Upcoming'],
  },

  // 2 Active Three-times-daily schedules (6 slots: 4 Taken, 2 Upcoming)
  {
    id: 'sch-7',
    patientId: 'pat-arthur',
    medicineId: 'med-2',
    doseAmount: '1 tablet',
    frequency: 'Three times daily',
    times: ['08:00', '13:00', '19:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-07-01',
    endDate: '2027-03-31',
    instructions: 'Take immediately with breakfast, lunch, and dinner.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken', 'Upcoming'],
  },
  {
    id: 'sch-8',
    patientId: 'pat-clara',
    medicineId: 'med-16',
    doseAmount: '15 ml',
    frequency: 'Three times daily',
    times: ['08:00', '14:00', '20:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-11-01',
    endDate: '2027-02-28',
    instructions: 'Measure with dosing cup and follow with water.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken', 'Upcoming'],
  },

  // 18 Active Twice-daily schedules (36 slots: 29 Taken, 4 Upcoming, 3 Missed)
  {
    id: 'sch-9',
    patientId: 'pat-arthur',
    medicineId: 'med-1',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['08:00', '20:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-08-14',
    endDate: '2027-02-14',
    instructions: 'Check seated blood pressure before evening dose.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Missed', 'Upcoming'],
  },
  {
    id: 'sch-10',
    patientId: 'pat-margaret',
    medicineId: 'med-4',
    doseAmount: '1 capsule',
    frequency: 'Twice daily',
    times: ['07:30', '19:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-09-18',
    endDate: '2027-01-18',
    instructions: 'Take 30 minutes before morning and evening meals.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Upcoming'],
  },
  {
    id: 'sch-11',
    patientId: 'pat-eleanor',
    medicineId: 'med-5',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['08:00', '20:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-06-10',
    endDate: '2027-06-10',
    instructions: 'Standard split-dose cholesterol regimen.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Upcoming'],
  },
  {
    id: 'sch-12',
    patientId: 'pat-eleanor',
    medicineId: 'med-6',
    doseAmount: '1 capsule',
    frequency: 'Twice daily',
    times: ['09:00', '18:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-01',
    endDate: '2027-04-01',
    instructions: 'Take with meals to support absorption.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Upcoming'],
  },
  {
    id: 'sch-13',
    patientId: 'pat-david',
    medicineId: 'med-7',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['08:30', '13:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-08-03',
    endDate: '2027-02-03',
    instructions: 'Rise slowly after morning dose.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Missed', 'Taken'],
  },
  {
    id: 'sch-14',
    patientId: 'pat-robert',
    medicineId: 'med-12',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['08:30', '13:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-08-19',
    endDate: '2027-02-19',
    instructions: 'Take 30 minutes prior to breakfast and lunch.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Missed', 'Taken'],
  },
  {
    id: 'sch-15',
    patientId: 'pat-david',
    medicineId: 'med-8',
    doseAmount: '15 ml',
    frequency: 'Twice daily',
    times: ['09:00', '13:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-20',
    endDate: '2027-01-20',
    instructions: 'Dilute in 120 ml cold water after meals.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-16',
    patientId: 'pat-evelyn',
    medicineId: 'med-9',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['07:30', '12:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-05-12',
    endDate: '2027-05-12',
    instructions: 'Keep 4 hours apart from calcium supplements.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-17',
    patientId: 'pat-harold',
    medicineId: 'med-13',
    doseAmount: '1 capsule',
    frequency: 'Twice daily',
    times: ['08:00', '14:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-07-15',
    endDate: '2027-01-15',
    instructions: 'Take with water; log blood pressure twice weekly.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-18',
    patientId: 'pat-harold',
    medicineId: 'med-14',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['08:30', '12:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-06-25',
    endDate: '2027-06-25',
    instructions: 'Take alongside food.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-19',
    patientId: 'pat-walter',
    medicineId: 'med-17',
    doseAmount: '1 capsule',
    frequency: 'Twice daily',
    times: ['08:00', '13:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-07-28',
    endDate: '2027-01-28',
    instructions: 'Swallow intact; do not open capsule.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-20',
    patientId: 'pat-beatrice',
    medicineId: 'med-19',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['08:00', '13:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-08-29',
    endDate: '2027-02-28',
    instructions: 'Take consistently at scheduled compartment chimes.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-21',
    patientId: 'pat-beatrice',
    medicineId: 'med-20',
    doseAmount: '1 capsule',
    frequency: 'Twice daily',
    times: ['08:30', '13:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-09-10',
    endDate: '2027-03-10',
    instructions: 'Take with food containing healthy fats.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-22',
    patientId: 'pat-samuel',
    medicineId: 'med-21',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['08:00', '14:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-07-11',
    endDate: '2027-01-11',
    instructions: 'Report any unexpected bleeding or bruising.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-23',
    patientId: 'pat-samuel',
    medicineId: 'med-22',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['07:30', '13:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-08-05',
    endDate: '2027-02-05',
    instructions: 'Swallow delayed-release tablet whole.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-24',
    patientId: 'pat-grace',
    medicineId: 'med-23',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['08:00', '14:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-09-02',
    endDate: '2027-03-02',
    instructions: 'Take with a full glass of water.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-25',
    patientId: 'pat-arthur',
    medicineId: 'med-1',
    doseAmount: '1 tablet',
    frequency: 'Twice daily',
    times: ['10:00', '15:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-01',
    endDate: '2027-03-01',
    instructions: 'Mid-day supplemental blood pressure titration.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },
  {
    id: 'sch-26',
    patientId: 'pat-margaret',
    medicineId: 'med-4',
    doseAmount: '1 capsule',
    frequency: 'Twice daily',
    times: ['11:00', '15:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-12',
    endDate: '2027-02-12',
    instructions: 'Additional midday gastro-protective dose.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken', 'Taken'],
  },

  // 6 Active Once-daily & Custom single-slot schedules (6 slots: all Taken)
  {
    id: 'sch-27',
    patientId: 'pat-eleanor',
    medicineId: 'med-5',
    doseAmount: '0.5 tablet',
    frequency: 'Custom',
    times: ['10:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-15',
    endDate: '2027-03-15',
    instructions: 'Custom mid-morning lipid booster check.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken'],
  },
  {
    id: 'sch-28',
    patientId: 'pat-david',
    medicineId: 'med-7',
    doseAmount: '1 tablet',
    frequency: 'Once daily',
    times: ['11:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-09-25',
    endDate: '2027-03-25',
    instructions: 'Mid-morning compartment verification slot.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken'],
  },
  {
    id: 'sch-29',
    patientId: 'pat-evelyn',
    medicineId: 'med-9',
    doseAmount: '1 tablet',
    frequency: 'Custom',
    times: ['09:30'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-05',
    endDate: '2027-04-05',
    instructions: 'Custom titration schedule on physician approval.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken'],
  },
  {
    id: 'sch-30',
    patientId: 'pat-harold',
    medicineId: 'med-13',
    doseAmount: '1 capsule',
    frequency: 'Once daily',
    times: ['11:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-09-14',
    endDate: '2027-02-14',
    instructions: 'Take with 150 ml water before noon walk.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken'],
  },
  {
    id: 'sch-31',
    patientId: 'pat-beatrice',
    medicineId: 'med-19',
    doseAmount: '1 tablet',
    frequency: 'Once daily',
    times: ['12:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-02',
    endDate: '2027-03-02',
    instructions: 'Noon blood pressure maintenance check.',
    reminderEnabled: true,
    status: 'Active',
    todayOutcomes: ['Taken'],
  },
  {
    id: 'sch-32',
    patientId: 'pat-samuel',
    medicineId: 'med-21',
    doseAmount: '1 tablet',
    frequency: 'Custom',
    times: ['10:00'],
    daysOfWeek: ALL_WEEKDAYS,
    startDate: '2026-10-18',
    endDate: '2027-04-18',
    instructions: 'Custom mid-morning antiplatelet reminder.',
    reminderEnabled: false,
    status: 'Active',
    todayOutcomes: ['Taken'],
  },
]
