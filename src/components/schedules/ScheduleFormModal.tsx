import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import {
  ALL_WEEKDAYS,
  WEEKDAY_WORKDAYS,
} from '../../data/schedulesMockData'
import type { MedicineRecord } from '../../types/medicine'
import type { PatientRecord } from '../../types/patient'
import type {
  MedicationScheduleRecord,
  ScheduleFormValues,
  ScheduleFrequency,
  ScheduleStatus,
  WeekdayCode,
} from '../../types/schedule'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'

export interface ScheduleFormModalProps {
  isOpen: boolean
  mode: 'add' | 'edit'
  patients: PatientRecord[]
  medicines: MedicineRecord[]
  todayIso: string
  initialSchedule?: MedicationScheduleRecord | null
  onClose: () => void
  onSubmit: (values: ScheduleFormValues) => void
}

type FormErrors = Partial<Record<keyof ScheduleFormValues, string>>

const FREQUENCY_LIST: ScheduleFrequency[] = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Custom',
]

function getDefaultTimesForFrequency(frequency: ScheduleFrequency): string[] {
  switch (frequency) {
    case 'Once daily':
      return ['08:00']
    case 'Twice daily':
      return ['08:00', '20:00']
    case 'Three times daily':
      return ['08:00', '14:00', '20:00']
    case 'Custom':
      return ['09:00']
  }
}

function buildInitialValues(
  mode: 'add' | 'edit',
  patients: PatientRecord[],
  medicines: MedicineRecord[],
  todayIso: string,
  schedule?: MedicationScheduleRecord | null,
): ScheduleFormValues {
  if (mode === 'edit' && schedule) {
    return {
      patientId: schedule.patientId,
      medicineId: schedule.medicineId,
      doseAmount: schedule.doseAmount,
      frequency: schedule.frequency,
      times: [...schedule.times],
      daysOfWeek: [...schedule.daysOfWeek],
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      instructions: schedule.instructions,
      reminderEnabled: schedule.reminderEnabled,
      status: schedule.status,
    }
  }

  const defaultPatientId = patients[0]?.id ?? ''
  const defaultMedicine = medicines.find(
    (med) => med.patientId === defaultPatientId,
  )

  return {
    patientId: defaultPatientId,
    medicineId: defaultMedicine?.id ?? '',
    doseAmount: defaultMedicine?.doseAmount ?? '1 tablet',
    frequency: 'Once daily',
    times: ['08:00'],
    daysOfWeek: [...ALL_WEEKDAYS],
    startDate: todayIso,
    endDate: '2027-03-31',
    instructions: defaultMedicine?.instructions ?? '',
    reminderEnabled: true,
    status: 'Active',
  }
}

function validateScheduleForm(values: ScheduleFormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.patientId) {
    errors.patientId = 'Select a patient.'
  }
  if (!values.medicineId) {
    errors.medicineId = 'Select a medicine assigned to this patient.'
  }
  if (!values.doseAmount.trim()) {
    errors.doseAmount = 'Enter a dose amount (e.g., 1 tablet).'
  }
  if (
    values.times.length === 0 ||
    values.times.some((time) => !time.trim())
  ) {
    errors.times = 'Specify at least one valid scheduled time.'
  }
  if (values.daysOfWeek.length === 0) {
    errors.daysOfWeek = 'Select at least one day of the week.'
  }
  if (!values.startDate) {
    errors.startDate = 'Select a start date.'
  }
  if (!values.endDate) {
    errors.endDate = 'Select an end date.'
  } else if (values.startDate && values.endDate < values.startDate) {
    errors.endDate = 'End date cannot be earlier than start date.'
  }
  if (values.instructions.trim().length < 4) {
    errors.instructions = 'Provide clear special instructions for this schedule.'
  }

  return errors
}

export function ScheduleFormModal({
  isOpen,
  mode,
  patients,
  medicines,
  todayIso,
  initialSchedule,
  onClose,
  onSubmit,
}: ScheduleFormModalProps) {
  const [values, setValues] = useState<ScheduleFormValues>(() =>
    buildInitialValues(mode, patients, medicines, todayIso, initialSchedule),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const patientMedicines = medicines.filter(
    (medicine) => medicine.patientId === values.patientId,
  )

  const clearError = (field: keyof ScheduleFormValues) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handlePatientChange = (nextPatientId: string) => {
    const matchingMedicines = medicines.filter(
      (med) => med.patientId === nextPatientId,
    )
    const firstMedicine = matchingMedicines[0]

    setValues((prev) => ({
      ...prev,
      patientId: nextPatientId,
      medicineId: firstMedicine?.id ?? '',
      doseAmount: firstMedicine?.doseAmount ?? prev.doseAmount,
      instructions: firstMedicine?.instructions ?? prev.instructions,
    }))
    clearError('patientId')
    clearError('medicineId')
  }

  const handleMedicineChange = (nextMedicineId: string) => {
    const selectedMedicine = medicines.find((m) => m.id === nextMedicineId)
    setValues((prev) => ({
      ...prev,
      medicineId: nextMedicineId,
      doseAmount: selectedMedicine?.doseAmount ?? prev.doseAmount,
      instructions:
        mode === 'add' && selectedMedicine?.instructions
          ? selectedMedicine.instructions
          : prev.instructions,
    }))
    clearError('medicineId')
  }

  const handleFrequencyChange = (nextFrequency: ScheduleFrequency) => {
    setValues((prev) => ({
      ...prev,
      frequency: nextFrequency,
      times:
        nextFrequency === 'Custom'
          ? prev.times.length > 0
            ? prev.times
            : ['09:00']
          : getDefaultTimesForFrequency(nextFrequency),
    }))
    clearError('times')
  }

  const handleTimeSlotChange = (index: number, nextTime: string) => {
    setValues((prev) => ({
      ...prev,
      times: prev.times.map((time, idx) => (idx === index ? nextTime : time)),
    }))
    clearError('times')
  }

  const handleAddTimeSlot = () => {
    setValues((prev) => ({
      ...prev,
      times: [...prev.times, '12:00'],
    }))
  }

  const handleRemoveTimeSlot = (index: number) => {
    setValues((prev) => ({
      ...prev,
      times: prev.times.filter((_, idx) => idx !== index),
    }))
  }

  const handleToggleDay = (day: WeekdayCode) => {
    setValues((prev) => {
      const exists = prev.daysOfWeek.includes(day)
      const nextDays = exists
        ? prev.daysOfWeek.filter((d) => d !== day)
        : ALL_WEEKDAYS.filter((d) => d === day || prev.daysOfWeek.includes(d))
      return { ...prev, daysOfWeek: nextDays }
    })
    clearError('daysOfWeek')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateScheduleForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit(values)
  }

  const inputClass = (hasError: boolean) =>
    cn(
      'focus-ring mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm text-navy-900 placeholder:text-navy-400 transition-colors',
      hasError
        ? 'border-rose-400 focus:border-rose-500'
        : 'border-slate-200 focus:border-emerald-500',
    )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-(--shadow-popover)">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2
              id="schedule-form-title"
              className="text-lg font-bold text-navy-900"
            >
              {mode === 'add' ? 'Add Medicine Schedule' : 'Edit Schedule'}
            </h2>
            <p className="mt-0.5 text-xs text-navy-500">
              Configure recurring dose windows, days, and smart pill box
              reminders.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close schedule form"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Patient Selection */}
            <div>
              <label
                htmlFor="schedule-patient"
                className="block text-xs font-semibold text-navy-800"
              >
                Patient <span className="text-rose-500">*</span>
              </label>
              <select
                id="schedule-patient"
                value={values.patientId}
                onChange={(e) => handlePatientChange(e.target.value)}
                aria-invalid={Boolean(errors.patientId)}
                className={inputClass(Boolean(errors.patientId))}
              >
                <option value="" disabled>
                  Select patient...
                </option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.fullName} (#{patient.boxId})
                  </option>
                ))}
              </select>
              {errors.patientId && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.patientId}
                </p>
              )}
            </div>

            {/* Medicine Selection filtered by patient */}
            <div>
              <label
                htmlFor="schedule-medicine"
                className="block text-xs font-semibold text-navy-800"
              >
                Medicine <span className="text-rose-500">*</span>
              </label>
              <select
                id="schedule-medicine"
                value={values.medicineId}
                onChange={(e) => handleMedicineChange(e.target.value)}
                disabled={patientMedicines.length === 0}
                aria-invalid={Boolean(errors.medicineId)}
                className={inputClass(Boolean(errors.medicineId))}
              >
                {patientMedicines.length === 0 ? (
                  <option value="">No medicines assigned to patient</option>
                ) : (
                  patientMedicines.map((medicine) => (
                    <option key={medicine.id} value={medicine.id}>
                      {medicine.name} ({medicine.strength})
                    </option>
                  ))
                )}
              </select>
              {errors.medicineId && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.medicineId}
                </p>
              )}
            </div>

            {/* Dose Amount */}
            <div>
              <label
                htmlFor="schedule-dose-amount"
                className="block text-xs font-semibold text-navy-800"
              >
                Dose Amount <span className="text-rose-500">*</span>
              </label>
              <input
                id="schedule-dose-amount"
                type="text"
                value={values.doseAmount}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, doseAmount: e.target.value }))
                  clearError('doseAmount')
                }}
                placeholder="e.g., 1 tablet or 15 ml"
                aria-invalid={Boolean(errors.doseAmount)}
                className={inputClass(Boolean(errors.doseAmount))}
              />
              {errors.doseAmount && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.doseAmount}
                </p>
              )}
            </div>

            {/* Frequency */}
            <div>
              <label
                htmlFor="schedule-frequency"
                className="block text-xs font-semibold text-navy-800"
              >
                Frequency <span className="text-rose-500">*</span>
              </label>
              <select
                id="schedule-frequency"
                value={values.frequency}
                onChange={(e) =>
                  handleFrequencyChange(e.target.value as ScheduleFrequency)
                }
                className={inputClass(false)}
              >
                {FREQUENCY_LIST.map((freq) => (
                  <option key={freq} value={freq}>
                    {freq}
                  </option>
                ))}
              </select>
            </div>

            {/* Time Selection */}
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-navy-800">
                  Scheduled Times <span className="text-rose-500">*</span>
                </span>
                {values.frequency === 'Custom' && (
                  <button
                    type="button"
                    onClick={handleAddTimeSlot}
                    className="focus-ring inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add time
                  </button>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap gap-2.5">
                {values.times.map((time, index) => (
                  <div key={`${index}-${values.frequency}`} className="flex items-center gap-1.5">
                    <label className="sr-only" htmlFor={`schedule-time-${index}`}>
                      Time slot {index + 1}
                    </label>
                    <input
                      id={`schedule-time-${index}`}
                      type="time"
                      value={time}
                      onChange={(e) => handleTimeSlotChange(index, e.target.value)}
                      className="focus-ring h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-navy-900 tabular-nums focus:border-emerald-500"
                    />
                    {values.frequency === 'Custom' && values.times.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTimeSlot(index)}
                        aria-label={`Remove time slot ${index + 1}`}
                        className="focus-ring rounded-lg p-1.5 text-navy-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {errors.times && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.times}
                </p>
              )}
            </div>

            {/* Days of the Week */}
            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-navy-800">
                  Days of the Week <span className="text-rose-500">*</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setValues((prev) => ({
                        ...prev,
                        daysOfWeek: [...ALL_WEEKDAYS],
                      }))
                      clearError('daysOfWeek')
                    }}
                    className="focus-ring rounded px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                  >
                    Every day
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setValues((prev) => ({
                        ...prev,
                        daysOfWeek: [...WEEKDAY_WORKDAYS],
                      }))
                      clearError('daysOfWeek')
                    }}
                    className="focus-ring rounded px-2 py-0.5 text-[11px] font-semibold text-navy-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Weekdays
                  </button>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_WEEKDAYS.map((day) => {
                  const selected = values.daysOfWeek.includes(day)
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleToggleDay(day)}
                      aria-pressed={selected}
                      className={cn(
                        'focus-ring rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                        selected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50',
                      )}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
              {errors.daysOfWeek && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.daysOfWeek}
                </p>
              )}
            </div>

            {/* Start Date & End Date */}
            <div>
              <label
                htmlFor="schedule-start-date"
                className="block text-xs font-semibold text-navy-800"
              >
                Start Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="schedule-start-date"
                type="date"
                value={values.startDate}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, startDate: e.target.value }))
                  clearError('startDate')
                  clearError('endDate')
                }}
                aria-invalid={Boolean(errors.startDate)}
                className={inputClass(Boolean(errors.startDate))}
              />
              {errors.startDate && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.startDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="schedule-end-date"
                className="block text-xs font-semibold text-navy-800"
              >
                End Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="schedule-end-date"
                type="date"
                value={values.endDate}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, endDate: e.target.value }))
                  clearError('endDate')
                }}
                aria-invalid={Boolean(errors.endDate)}
                className={inputClass(Boolean(errors.endDate))}
              />
              {errors.endDate && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.endDate}
                </p>
              )}
            </div>

            {mode === 'edit' && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="schedule-status"
                  className="block text-xs font-semibold text-navy-800"
                >
                  Schedule Status
                </label>
                <select
                  id="schedule-status"
                  value={values.status}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      status: e.target.value as ScheduleStatus,
                    }))
                  }
                  className={inputClass(false)}
                >
                  <option value="Active">Active</option>
                  <option value="Paused">Paused</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            )}

            {/* Special Instructions */}
            <div className="sm:col-span-2">
              <label
                htmlFor="schedule-instructions"
                className="block text-xs font-semibold text-navy-800"
              >
                Special Instructions <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="schedule-instructions"
                rows={2}
                value={values.instructions}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    instructions: e.target.value,
                  }))
                  clearError('instructions')
                }}
                placeholder="e.g., Take with food; trigger smart box chime for 60 seconds."
                aria-invalid={Boolean(errors.instructions)}
                className={cn(
                  'focus-ring mt-1.5 w-full rounded-xl border bg-white p-3 text-sm text-navy-900 placeholder:text-navy-400 transition-colors',
                  errors.instructions
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-slate-200 focus:border-emerald-500',
                )}
              />
              {errors.instructions && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.instructions}
                </p>
              )}
            </div>

            {/* Reminder Toggle */}
            <div className="sm:col-span-2 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-navy-900">
                  Smart Box & Caregiver Reminders
                </p>
                <p className="text-[11px] text-navy-500">
                  Enable scheduled compartment LED/chime notifications.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={values.reminderEnabled}
                onClick={() =>
                  setValues((prev) => ({
                    ...prev,
                    reminderEnabled: !prev.reminderEnabled,
                  }))
                }
                className={cn(
                  'focus-ring relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer',
                  values.reminderEnabled ? 'bg-emerald-600' : 'bg-slate-300',
                )}
              >
                <span className="sr-only">Toggle reminders</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform',
                    values.reminderEnabled ? 'translate-x-5' : 'translate-x-0',
                  )}
                />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="outline" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              {mode === 'add' ? 'Create Schedule' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
