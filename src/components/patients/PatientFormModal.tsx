import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import type {
  PatientFormValues,
  PatientGender,
  PatientRecord,
  PatientStatus,
} from '../../types/patient'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'

export interface PatientFormModalProps {
  isOpen: boolean
  mode: 'add' | 'edit'
  initialPatient?: PatientRecord | null
  onClose: () => void
  onSubmit: (values: PatientFormValues) => void
}

type FormErrors = Partial<Record<keyof PatientFormValues, string>>

const DEFAULT_VALUES: PatientFormValues = {
  fullName: '',
  age: '',
  gender: 'Female',
  contactNumber: '',
  email: '',
  address: '',
  emergencyContact: '',
  notes: '',
  status: 'Active',
}

function getInitialValues(
  mode: 'add' | 'edit',
  patient?: PatientRecord | null,
): PatientFormValues {
  if (mode === 'edit' && patient) {
    return {
      fullName: patient.fullName,
      age: String(patient.age),
      gender: patient.gender,
      contactNumber: patient.contactNumber,
      email: patient.email,
      address: patient.address,
      emergencyContact: patient.emergencyContact,
      notes: patient.notes,
      status: patient.status,
    }
  }
  return DEFAULT_VALUES
}

function validateForm(values: PatientFormValues): FormErrors {
  const errors: FormErrors = {}

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter the patient’s full name (at least 2 characters).'
  }

  const parsedAge = Number(values.age)
  if (
    !values.age.trim() ||
    !Number.isInteger(parsedAge) ||
    parsedAge < 1 ||
    parsedAge > 120
  ) {
    errors.age = 'Enter a valid age between 1 and 120.'
  }

  if (!values.gender) {
    errors.gender = 'Select a gender option.'
  }

  const digitsCount = values.contactNumber.replace(/\D/g, '').length
  if (digitsCount < 7) {
    errors.contactNumber = 'Enter a valid contact phone number (at least 7 digits).'
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  if (values.address.trim().length < 5) {
    errors.address = 'Enter a complete street address.'
  }

  if (values.emergencyContact.trim().length < 3) {
    errors.emergencyContact = 'Provide an emergency contact name and number.'
  }

  return errors
}

export function PatientFormModal({
  isOpen,
  mode,
  initialPatient,
  onClose,
  onSubmit,
}: PatientFormModalProps) {
  const [values, setValues] = useState<PatientFormValues>(() =>
    getInitialValues(mode, initialPatient),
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

  const updateField = <K extends keyof PatientFormValues>(
    field: K,
    value: PatientFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateForm(values)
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
      aria-labelledby="patient-form-title"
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
              id="patient-form-title"
              className="text-lg font-bold text-navy-900"
            >
              {mode === 'add' ? 'Add New Patient' : 'Edit Patient Profile'}
            </h2>
            <p className="mt-0.5 text-xs text-navy-500">
              {mode === 'add'
                ? 'Create a local demo patient record in your caregiver directory.'
                : `Update details for ${initialPatient?.fullName ?? 'patient'}.`}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close patient form"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="patient-full-name"
                className="block text-xs font-semibold text-navy-800"
              >
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="patient-full-name"
                type="text"
                value={values.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="e.g., Dorothy Alvarez"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? 'patient-full-name-error' : undefined
                }
                className={inputClass(Boolean(errors.fullName))}
              />
              {errors.fullName && (
                <p
                  id="patient-full-name-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="patient-age"
                className="block text-xs font-semibold text-navy-800"
              >
                Age <span className="text-rose-500">*</span>
              </label>
              <input
                id="patient-age"
                type="number"
                min={1}
                max={120}
                value={values.age}
                onChange={(e) => updateField('age', e.target.value)}
                placeholder="e.g., 72"
                aria-invalid={Boolean(errors.age)}
                aria-describedby={errors.age ? 'patient-age-error' : undefined}
                className={inputClass(Boolean(errors.age))}
              />
              {errors.age && (
                <p
                  id="patient-age-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.age}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="patient-gender"
                className="block text-xs font-semibold text-navy-800"
              >
                Gender <span className="text-rose-500">*</span>
              </label>
              <select
                id="patient-gender"
                value={values.gender}
                onChange={(e) =>
                  updateField('gender', e.target.value as PatientGender)
                }
                className={inputClass(Boolean(errors.gender))}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="patient-contact"
                className="block text-xs font-semibold text-navy-800"
              >
                Contact Number <span className="text-rose-500">*</span>
              </label>
              <input
                id="patient-contact"
                type="tel"
                value={values.contactNumber}
                onChange={(e) => updateField('contactNumber', e.target.value)}
                placeholder="e.g., (555) 019-4820"
                aria-invalid={Boolean(errors.contactNumber)}
                aria-describedby={
                  errors.contactNumber ? 'patient-contact-error' : undefined
                }
                className={inputClass(Boolean(errors.contactNumber))}
              />
              {errors.contactNumber && (
                <p
                  id="patient-contact-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.contactNumber}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="patient-email"
                className="block text-xs font-semibold text-navy-800"
              >
                Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="patient-email"
                type="email"
                value={values.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="e.g., dorothy.alvarez@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'patient-email-error' : undefined
                }
                className={inputClass(Boolean(errors.email))}
              />
              {errors.email && (
                <p
                  id="patient-email-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.email}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="patient-address"
                className="block text-xs font-semibold text-navy-800"
              >
                Address <span className="text-rose-500">*</span>
              </label>
              <input
                id="patient-address"
                type="text"
                value={values.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="e.g., 210 Cedar St, Brookline"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={
                  errors.address ? 'patient-address-error' : undefined
                }
                className={inputClass(Boolean(errors.address))}
              />
              {errors.address && (
                <p
                  id="patient-address-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.address}
                </p>
              )}
            </div>

            <div className={mode === 'edit' ? '' : 'sm:col-span-2'}>
              <label
                htmlFor="patient-emergency"
                className="block text-xs font-semibold text-navy-800"
              >
                Emergency Contact <span className="text-rose-500">*</span>
              </label>
              <input
                id="patient-emergency"
                type="text"
                value={values.emergencyContact}
                onChange={(e) =>
                  updateField('emergencyContact', e.target.value)
                }
                placeholder="e.g., Luis Alvarez (Son) · (555) 019-9110"
                aria-invalid={Boolean(errors.emergencyContact)}
                aria-describedby={
                  errors.emergencyContact ? 'patient-emergency-error' : undefined
                }
                className={inputClass(Boolean(errors.emergencyContact))}
              />
              {errors.emergencyContact && (
                <p
                  id="patient-emergency-error"
                  className="mt-1 text-xs font-medium text-rose-600"
                >
                  {errors.emergencyContact}
                </p>
              )}
            </div>

            {mode === 'edit' && (
              <div>
                <label
                  htmlFor="patient-status"
                  className="block text-xs font-semibold text-navy-800"
                >
                  Care Status
                </label>
                <select
                  id="patient-status"
                  value={values.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as PatientStatus)
                  }
                  className={inputClass(false)}
                >
                  <option value="Active">Active</option>
                  <option value="Needs Attention">Needs Attention</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="patient-notes"
                className="block text-xs font-semibold text-navy-800"
              >
                Caregiver Notes
              </label>
              <textarea
                id="patient-notes"
                rows={3}
                value={values.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Optional dosing preferences, meal timing, or device reminder notes..."
                className="focus-ring mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-navy-900 placeholder:text-navy-400 transition-colors focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="outline" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              {mode === 'add' ? 'Add Patient' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
