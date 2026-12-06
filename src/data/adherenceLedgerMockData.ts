import { getLocalIsoDate, shiftIsoDate } from './caregiverMockData'
import { INITIAL_MEDICINES } from './medicinesMockData'
import { INITIAL_PATIENTS } from './patientsMockData'
import type {
  AdherenceStatusTier,
  AdherenceSummaryMetrics,
  DoseEventOutcome,
  DoseEventRecord,
  MedicineAdherenceBreakdown,
  PatientAdherenceSummary,
  ScheduledDoseSlot,
  TrendPoint,
} from '../types/adherence'

interface PatientQuotaSpec {
  patientId: string
  taken: number
  missed: number
  held: number
}

// 12 patients × 104 eligible slots each = 1,248 total eligible scheduled doses
// Taken = 1,148 | Missed = 72 | Held = 28 | Adherence = 1,148 / 1,248 = 92%
const PATIENT_QUOTAS: PatientQuotaSpec[] = [
  { patientId: 'pat-arthur', taken: 81, missed: 17, held: 6 },
  { patientId: 'pat-margaret', taken: 82, missed: 16, held: 6 },
  { patientId: 'pat-robert', taken: 89, missed: 10, held: 5 },
  { patientId: 'pat-clara', taken: 92, missed: 8, held: 4 },
  { patientId: 'pat-samuel', taken: 96, missed: 5, held: 3 },
  { patientId: 'pat-harold', taken: 98, missed: 4, held: 2 },
  { patientId: 'pat-walter', taken: 100, missed: 3, held: 1 },
  { patientId: 'pat-david', taken: 100, missed: 3, held: 1 },
  { patientId: 'pat-beatrice', taken: 102, missed: 2, held: 0 },
  { patientId: 'pat-grace', taken: 102, missed: 2, held: 0 },
  { patientId: 'pat-evelyn', taken: 103, missed: 1, held: 0 },
  { patientId: 'pat-eleanor', taken: 103, missed: 1, held: 0 },
]

const TIME_WINDOWS: Array<{
  window: 'Morning' | 'Afternoon' | 'Evening'
  time: string
  recorded: string
}> = [
  { window: 'Morning', time: '08:00 AM', recorded: '08:06 AM' },
  { window: 'Afternoon', time: '01:00 PM', recorded: '01:05 PM' },
  { window: 'Evening', time: '07:30 PM', recorded: '07:34 PM' },
]

export function getAdherenceTier(percent: number): AdherenceStatusTier {
  if (percent >= 90) return 'Good'
  if (percent >= 80) return 'Needs Attention'
  return 'Critical'
}

export function formatShortMonthDay(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) return isoDate
  const date = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function buildHistoricalLedger(todayIso: string): {
  slots: ScheduledDoseSlot[]
  events: DoseEventRecord[]
} {
  const slots: ScheduledDoseSlot[] = []
  const events: DoseEventRecord[] = []

  // Build 104 eligible slots across the last 56 days (8 weeks) + 3 future slots per patient
  PATIENT_QUOTAS.forEach((quota, patientIdx) => {
    const patientMeds = INITIAL_MEDICINES.filter(
      (med) => med.patientId === quota.patientId,
    )
    const medA = patientMeds[0] ?? INITIAL_MEDICINES[0]
    const medB = patientMeds[1] ?? medA

    // Distribute Missed and Held slots evenly across the 56-day history
    // while avoiding clustering everything on one day
    const outcomes: DoseEventOutcome[] = Array.from(
      { length: 104 },
      () => 'Taken',
    )

    for (let m = 0; m < quota.missed; m++) {
      // Spread missed doses across recent and older weeks
      const pos = Math.min(103, Math.round(((m + 0.5) * 104) / quota.missed))
      outcomes[pos] = 'Missed'
    }

    let heldPlaced = 0
    for (let h = 0; h < 104 && heldPlaced < quota.held; h++) {
      const candidate = (h * 11 + patientIdx * 3) % 104
      if (outcomes[candidate] === 'Taken') {
        outcomes[candidate] = 'Held'
        heldPlaced += 1
      }
    }

    // Create 104 historical eligible slots (2 slots/day for 52 days within last 56 days)
    for (let i = 0; i < 104; i++) {
      const daysAgo = 55 - Math.floor((i * 56) / 104)
      const dateIso = shiftIsoDate(todayIso, -daysAgo)
      const weekIndex = Math.min(7, Math.floor((55 - daysAgo) / 7))
      const medicine = i % 2 === 0 ? medA : medB
      const winInfo = TIME_WINDOWS[(i + patientIdx) % TIME_WINDOWS.length]
      const slotId = `slot-${quota.patientId}-${i}`

      slots.push({
        id: slotId,
        patientId: quota.patientId,
        medicineId: medicine.id,
        dateIso,
        weekIndex,
        timeWindow: winInfo.window,
        scheduledTime: winInfo.time,
        isFuture: false,
      })

      const outcome = outcomes[i]
      if (outcome === 'Taken') {
        events.push({
          id: `evt-${slotId}`,
          slotId,
          patientId: quota.patientId,
          medicineId: medicine.id,
          dateIso,
          outcome: 'Taken',
          recordedAt: winInfo.recorded,
          source: i % 5 === 0 ? 'Caregiver Confirmed' : 'Compartment Sensor',
          note:
            i % 5 === 0
              ? 'Logged by caregiver follow-up (compartment access/dose log).'
              : 'Compartment lid sensor opened during scheduled window.',
        })
      } else if (outcome === 'Missed') {
        events.push({
          id: `evt-${slotId}`,
          slotId,
          patientId: quota.patientId,
          medicineId: medicine.id,
          dateIso,
          outcome: 'Missed',
          recordedAt: winInfo.time,
          source: 'Window Elapsed',
          note: 'Scheduled dose window closed with no recorded compartment access.',
        })
      } else {
        events.push({
          id: `evt-${slotId}`,
          slotId,
          patientId: quota.patientId,
          medicineId: medicine.id,
          dateIso,
          outcome: 'Held',
          recordedAt: winInfo.time,
          source: 'Clinician Hold',
          note: 'Skipped under active caregiver/clinician hold.',
        })
      }
    }

    // Add 3 future scheduled slots per patient (36 total) excluded from adherence calculations
    for (let f = 1; f <= 3; f++) {
      const futureDate = shiftIsoDate(todayIso, f)
      const medicine = f % 2 === 0 ? medB : medA
      const winInfo = TIME_WINDOWS[f % TIME_WINDOWS.length]
      slots.push({
        id: `slot-future-${quota.patientId}-${f}`,
        patientId: quota.patientId,
        medicineId: medicine.id,
        dateIso: futureDate,
        weekIndex: 7,
        timeWindow: winInfo.window,
        scheduledTime: winInfo.time,
        isFuture: true,
      })
    }
  })

  return { slots, events }
}

const DEFAULT_LEDGER = buildHistoricalLedger(getLocalIsoDate())

export const HISTORICAL_DOSE_SLOTS: ScheduledDoseSlot[] = DEFAULT_LEDGER.slots
export const HISTORICAL_DOSE_EVENTS: DoseEventRecord[] = DEFAULT_LEDGER.events

export function computeAdherenceSummary(
  slots: ScheduledDoseSlot[],
  eventsBySlotId: Map<string, DoseEventRecord>,
): AdherenceSummaryMetrics {
  const eligibleSlots = slots.filter((slot) => !slot.isFuture)
  const excludedFuture = slots.length - eligibleSlots.length

  let takenCount = 0
  let missedCount = 0
  let heldCount = 0

  for (const slot of eligibleSlots) {
    const event = eventsBySlotId.get(slot.id)
    if (!event) continue
    if (event.outcome === 'Taken') takenCount += 1
    else if (event.outcome === 'Missed') missedCount += 1
    else if (event.outcome === 'Held') heldCount += 1
  }

  const adherencePercent =
    eligibleSlots.length > 0
      ? Math.round((takenCount / eligibleSlots.length) * 100)
      : 0

  return {
    totalScheduledAll: slots.length,
    eligibleScheduled: eligibleSlots.length,
    excludedFuture,
    takenCount,
    missedCount,
    heldCount,
    adherencePercent,
  }
}

export function computePatientAdherenceSummaries(
  slots: ScheduledDoseSlot[],
  eventsBySlotId: Map<string, DoseEventRecord>,
): PatientAdherenceSummary[] {
  return INITIAL_PATIENTS.map((patient) => {
    const patientSlots = slots.filter((s) => s.patientId === patient.id)
    const eligibleSlots = patientSlots.filter((s) => !s.isFuture)
    const excludedFuture = patientSlots.length - eligibleSlots.length

    let takenCount = 0
    let missedCount = 0
    let heldCount = 0
    let latestEvent: DoseEventRecord | null = null

    for (const slot of eligibleSlots) {
      const event = eventsBySlotId.get(slot.id)
      if (!event) continue
      if (event.outcome === 'Taken') takenCount += 1
      else if (event.outcome === 'Missed') missedCount += 1
      else if (event.outcome === 'Held') heldCount += 1

      if (!latestEvent || event.dateIso >= latestEvent.dateIso) {
        latestEvent = event
      }
    }

    const adherencePercent =
      eligibleSlots.length > 0
        ? Math.round((takenCount / eligibleSlots.length) * 100)
        : 0

    const lastActivityLabel = latestEvent
      ? `${formatShortMonthDay(latestEvent.dateIso)} · ${latestEvent.recordedAt} (${latestEvent.outcome})`
      : 'No recorded activity'

    return {
      patientId: patient.id,
      patientName: patient.fullName,
      patientInitials: patient.initials,
      boxId: patient.boxId,
      eligibleScheduled: eligibleSlots.length,
      excludedFuture,
      takenCount,
      missedCount,
      heldCount,
      adherencePercent,
      lastActivityLabel,
      status: getAdherenceTier(adherencePercent),
    }
  })
}

export function computeMedicineAdherenceRows(
  slots: ScheduledDoseSlot[],
  eventsBySlotId: Map<string, DoseEventRecord>,
): MedicineAdherenceBreakdown[] {
  const patientMap = new Map(INITIAL_PATIENTS.map((p) => [p.id, p]))
  const medicineMap = new Map(INITIAL_MEDICINES.map((m) => [m.id, m]))
  const grouped = new Map<string, ScheduledDoseSlot[]>()

  for (const slot of slots) {
    if (slot.isFuture) continue
    const key = `${slot.patientId}::${slot.medicineId}`
    const existing = grouped.get(key)
    if (existing) existing.push(slot)
    else grouped.set(key, [slot])
  }

  const rows: MedicineAdherenceBreakdown[] = []

  for (const [, groupSlots] of grouped.entries()) {
    const sample = groupSlots[0]
    const patient = patientMap.get(sample.patientId)
    const medicine = medicineMap.get(sample.medicineId)
    if (!patient || !medicine) continue

    let takenCount = 0
    let missedCount = 0

    for (const slot of groupSlots) {
      const event = eventsBySlotId.get(slot.id)
      if (!event) continue
      if (event.outcome === 'Taken') takenCount += 1
      else if (event.outcome === 'Missed') missedCount += 1
    }

    const adherencePercent =
      groupSlots.length > 0
        ? Math.round((takenCount / groupSlots.length) * 100)
        : 0

    rows.push({
      medicineId: medicine.id,
      medicineName: medicine.name,
      strength: medicine.strength,
      category: medicine.category,
      patientId: patient.id,
      patientName: patient.fullName,
      eligibleScheduled: groupSlots.length,
      takenCount,
      missedCount,
      adherencePercent,
    })
  }

  return rows.sort((a, b) => a.patientName.localeCompare(b.patientName))
}

export function computeDailyTrendLast7Days(
  todayIso: string,
  slots: ScheduledDoseSlot[],
  eventsBySlotId: Map<string, DoseEventRecord>,
): TrendPoint[] {
  const points: TrendPoint[] = []

  for (let offset = 6; offset >= 0; offset--) {
    const dateIso = shiftIsoDate(todayIso, -offset)
    const daySlots = slots.filter(
      (slot) => !slot.isFuture && slot.dateIso === dateIso,
    )
    let takenCount = 0
    let missedCount = 0

    for (const slot of daySlots) {
      const ev = eventsBySlotId.get(slot.id)
      if (ev?.outcome === 'Taken') takenCount += 1
      if (ev?.outcome === 'Missed') missedCount += 1
    }

    const [y, m, d] = dateIso.split('-').map(Number)
    const dateObj = new Date(y, m - 1, d)
    const shortDay = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
    }).format(dateObj)
    const fullLabel = formatShortMonthDay(dateIso)

    points.push({
      label: shortDay,
      fullLabel,
      adherencePercent:
        daySlots.length > 0
          ? Math.round((takenCount / daySlots.length) * 100)
          : 0,
      takenCount,
      eligibleCount: daySlots.length,
      missedCount,
    })
  }

  return points
}

export function computeWeeklyTrendLast8Weeks(
  todayIso: string,
  slots: ScheduledDoseSlot[],
  eventsBySlotId: Map<string, DoseEventRecord>,
): TrendPoint[] {
  const points: TrendPoint[] = []

  for (let w = 0; w < 8; w++) {
    const weekStartIso = shiftIsoDate(todayIso, -(7 - w) * 7 - 6)
    const weekSlots = slots.filter(
      (slot) => !slot.isFuture && slot.weekIndex === w,
    )

    let takenCount = 0
    let missedCount = 0
    for (const slot of weekSlots) {
      const ev = eventsBySlotId.get(slot.id)
      if (ev?.outcome === 'Taken') takenCount += 1
      if (ev?.outcome === 'Missed') missedCount += 1
    }

    points.push({
      label: `W${w + 1}`,
      fullLabel: `Week of ${formatShortMonthDay(weekStartIso)}`,
      adherencePercent:
        weekSlots.length > 0
          ? Math.round((takenCount / weekSlots.length) * 100)
          : 0,
      takenCount,
      eligibleCount: weekSlots.length,
      missedCount,
    })
  }

  return points
}
