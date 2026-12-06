import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import {
  FREQUENCY_OPTIONS,
  MEDICINE_CATEGORIES,
} from '../../data/medicinesMockData'
import type {
  DosageForm,
  MedicineCategory,
  MedicineFormValues,
  MedicineRecord,
  MedicineStatus,
} from '../../types/medicine'
import type { PatientRecord } from '../../types/patient'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'

export interface MedicineFormModalProps {
  isOpen: boolean
  mode: 'add' | 'edit'
  patients: PatientRecord[]
  initialMedicine?: MedicineRecord | null
  onClose: () => void
  onSubmit: (values: MedicineFormValues) => void
}

type FormErrors = Partial<Record<keyof MedicineFormValues, string>>

function buildInitialValues(
  mode: 'add' | 'edit',
  patients: PatientRecord[],
  medicine?: MedicineRecord | null,
): MedicineFormValues {
  if (mode === 'edit' && medicine) {
    return {
      name: medicine.name,
      category: medicine.category,
      strength: medicine.strength,
      dosageForm: medicine.dosageForm,
      patientId: medicine.patientId,
      doseAmount: medicine.doseAmount,
      frequency: medicine.frequency,
      instructions: medicine.instructions,
      startDate: medicine.startDate,
      endDate: medicine.endDate,
      status: medicine.status,
      notes: medicine.notes,
    }
  }

  return {
    name: '',
    category: 'Cardiovascular',
    strength: '',
    dosageForm: 'Tablet',
    patientId: patients[0]?.id ?? '',
    doseAmount: '',
    frequency: 'Once daily',
    instructions: '',
    startDate: '',
    endDate: '',
    status: 'Active',
    notes: '',
  }
}

function validateMedicineForm(values: MedicineFormValues): FormErrors {
  const errors: FormErrors = {}

  if (values.name.trim().length < 2) {
    errors.name = 'Enter the medicine name (at least 2 characters).'
  }
  if (!values.category) {
    errors.category = 'Select a medicine category.'
  }
  if (!values.strength.trim()) {
    errors.strength = 'Enter dosage strength (e.g., 500 mg).'
  }
  if (!values.dosageForm) {
    errors.dosageForm = 'Select a dosage form.'
  }
  if (!values.patientId) {
    errors.patientId = 'Assign this medicine to a patient.'
  }
  if (!values.doseAmount.trim()) {
    errors.doseAmount = 'Enter dose amount (e.g., 1 tablet or 10 ml).'
  }
  if (!values.frequency.trim()) {
    errors.frequency = 'Select a dosing frequency.'
  }
  if (values.instructions.trim().length < 4) {
    errors.instructions = 'Provide clear dosage instructions.'
  }
  if (!values.startDate) {
    errors.startDate = 'Select a start date.'
  }
  if (!values.endDate) {
    errors.endDate = 'Select an end date.'
  } else if (values.startDate && values.endDate < values.startDate) {
    errors.endDate = 'End date cannot be earlier than start date.'
  }

  return errors
}

export function MedicineFormModal({
  isOpen,
  mode,
  patients,
  initialMedicine,
  onClose,
  onSubmit,
}: MedicineFormModalProps) {
  const [values, setValues] = useState<MedicineFormValues>(() =>
    buildInitialValues(mode, patients, initialMedicine),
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

  const updateField = <K extends keyof MedicineFormValues>(
    field: K,
    value: MedicineFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateMedicineForm(values)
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
      aria-labelledby="medicine-form-title"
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
              id="medicine-form-title"
              className="text-lg font-bold text-navy-900"
            >
              {mode === 'add' ? 'Add New Medicine' : 'Edit Medicine'}
            </h2>
            <p className="mt-0.5 text-xs text-navy-500">
              {mode === 'add'
                ? 'Assign a prescription, dosage instructions, and schedule to a patient.'
                : `Update prescription settings for ${initialMedicine?.name ?? 'medicine'}.`}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close medicine form"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="medicine-name"
                className="block text-xs font-semibold text-navy-800"
              >
                Medicine Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="medicine-name"
                type="text"
                value={values.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g., Metoprolol"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'medicine-name-error' : undefined}
                className={inputClass(Boolean(errors.name))}
              />
              {errors.name && (
                <p
                  id="medicine-name-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="medicine-category"
                className="block text-xs font-semibold text-navy-800"
              >
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="medicine-category"
                value={values.category}
                onChange={(e) =>
                  updateField('category', e.target.value as MedicineCategory)
                }
                className={inputClass(Boolean(errors.category))}
              >
                {MEDICINE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="medicine-strength"
                className="block text-xs font-semibold text-navy-800"
              >
                Strength <span className="text-rose-500">*</span>
              </label>
              <input
                id="medicine-strength"
                type="text"
                value={values.strength}
                onChange={(e) => updateField('strength', e.target.value)}
                placeholder="e.g., 500 mg"
                aria-invalid={Boolean(errors.strength)}
                aria-describedby={
                  errors.strength ? 'medicine-strength-error' : undefined
                }
                className={inputClass(Boolean(errors.strength))}
              />
              {errors.strength && (
                <p
                  id="medicine-strength-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.strength}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="medicine-form"
                className="block text-xs font-semibold text-navy-800"
              >
                Dosage Form <span className="text-rose-500">*</span>
              </label>
              <select
                id="medicine-form"
                value={values.dosageForm}
                onChange={(e) =>
                  updateField('dosageForm', e.target.value as DosageForm)
                }
                className={inputClass(Boolean(errors.dosageForm))}
              >
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Syrup">Syrup</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="medicine-patient"
                className="block text-xs font-semibold text-navy-800"
              >
                Assigned Patient <span className="text-rose-500">*</span>
              </label>
              <select
                id="medicine-patient"
                value={values.patientId}
                onChange={(e) => updateField('patientId', e.target.value)}
                aria-invalid={Boolean(errors.patientId)}
                aria-describedby={
                  errors.patientId ? 'medicine-patient-error' : undefined
                }
                className={inputClass(Boolean(errors.patientId))}
              >
                <option value="" disabled>
                  Select a patient...
                </option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.fullName} (#{patient.boxId})
                  </option>
                ))}
              </select>
              {errors.patientId && (
                <p
                  id="medicine-patient-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.patientId}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="medicine-dose-amount"
                className="block text-xs font-semibold text-navy-800"
              >
                Dose Amount <span className="text-rose-500">*</span>
              </label>
              <input
                id="medicine-dose-amount"
                type="text"
                value={values.doseAmount}
                onChange={(e) => updateField('doseAmount', e.target.value)}
                placeholder="e.g., 1 tablet or 10 ml"
                aria-invalid={Boolean(errors.doseAmount)}
                aria-describedby={
                  errors.doseAmount ? 'medicine-dose-amount-error' : undefined
                }
                className={inputClass(Boolean(errors.doseAmount))}
              />
              {errors.doseAmount && (
                <p
                  id="medicine-dose-amount-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.doseAmount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="medicine-frequency"
                className="block text-xs font-semibold text-navy-800"
              >
                Frequency <span className="text-rose-500">*</span>
              </label>
              <select
                id="medicine-frequency"
                value={values.frequency}
                onChange={(e) => updateField('frequency', e.target.value)}
                className={inputClass(Boolean(errors.frequency))}
              >
                {FREQUENCY_OPTIONS.map((freq) => (
                  <option key={freq} value={freq}>
                    {freq}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="medicine-instructions"
                className="block text-xs font-semibold text-navy-800"
              >
                Instructions <span className="text-rose-500">*</span>
              </label>
              <input
                id="medicine-instructions"
                type="text"
                value={values.instructions}
                onChange={(e) => updateField('instructions', e.target.value)}
                placeholder="e.g., Take 1 tablet with water after breakfast."
                aria-invalid={Boolean(errors.instructions)}
                aria-describedby={
                  errors.instructions ? 'medicine-instructions-error' : undefined
                }
                className={inputClass(Boolean(errors.instructions))}
              />
              {errors.instructions && (
                <p
                  id="medicine-instructions-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.instructions}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="medicine-start-date"
                className="block text-xs font-semibold text-navy-800"
              >
                Start Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="medicine-start-date"
                type="date"
                value={values.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                aria-invalid={Boolean(errors.startDate)}
                aria-describedby={
                  errors.startDate ? 'medicine-start-date-error' : undefined
                }
                className={inputClass(Boolean(errors.startDate))}
              />
              {errors.startDate && (
                <p
                  id="medicine-start-date-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.startDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="medicine-end-date"
                className="block text-xs font-semibold text-navy-800"
              >
                End Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="medicine-end-date"
                type="date"
                value={values.endDate}
                onChange={(e) => updateField('endDate', e.target.value)}
                aria-invalid={Boolean(errors.endDate)}
                aria-describedby={
                  errors.endDate ? 'medicine-end-date-error' : undefined
                }
                className={inputClass(Boolean(errors.endDate))}
              />
              {errors.endDate && (
                <p
                  id="medicine-end-date-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.endDate}
                </p>
              )}
            </div>

            {mode === 'edit' && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="medicine-status"
                  className="block text-xs font-semibold text-navy-800"
                >
                  Prescription Status
                </label>
                <select
                  id="medicine-status"
                  value={values.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as MedicineStatus)
                  }
                  className={inputClass(false)}
                >
                  <option value="Active">Active</option>
                  <option value="Paused">Paused</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="medicine-notes"
                className="block text-xs font-semibold text-navy-800"
              >
                Clinical Notes
              </label>
              <textarea
                id="medicine-notes"
                rows={3}
                value={values.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Optional pharmacist precautions, refill schedule, or monitoring notes..."
                className="focus-ring mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-navy-900 placeholder:text-navy-400 transition-colors focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="outline" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              {mode === 'add' ? 'Add Medicine' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
