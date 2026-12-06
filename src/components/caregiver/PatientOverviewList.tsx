import { ChevronRight, Pill } from 'lucide-react'
import type {
  PatientCareStatus,
  PatientOverviewRecord,
} from '../../types/caregiver'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Card, CardHeader } from '../ui/Card'

export interface PatientOverviewListProps {
  patients: PatientOverviewRecord[]
  selectedPatientId: string | null
  onSelectPatient: (patient: PatientOverviewRecord) => void
}

const PATIENT_STATUS_TONE: Record<PatientCareStatus, BadgeTone> = {
  'On Track': 'emerald',
  'Needs Attention': 'amber',
  'Missed Today': 'rose',
}

export function PatientOverviewList({
  patients,
  selectedPatientId,
  onSelectPatient,
}: PatientOverviewListProps) {
  return (
    <Card padding="md" className="flex flex-col">
      <CardHeader
        title="Patient Overview"
        description="Click any patient row to inspect medications and filter activity"
        action={<Badge tone="neutral">{patients.length} shown of 12</Badge>}
      />

      <ul
        className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white"
        aria-label="Patient overview list"
      >
        {patients.map((patient) => {
          const isSelected = selectedPatientId === patient.id
          return (
            <li key={patient.id}>
              <button
                type="button"
                onClick={() => onSelectPatient(patient)}
                aria-pressed={isSelected}
                className={cn(
                  'focus-ring flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-emerald-50/70'
                    : 'hover:bg-slate-50/90',
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      patient.status === 'Missed Today'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : patient.status === 'Needs Attention'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-navy-900 text-white',
                    )}
                  >
                    {patient.initials}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {patient.name}
                      </p>
                      <span className="text-[11px] font-medium text-navy-400">
                        #{patient.boxId}
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-navy-500">
                      <Pill className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>{patient.medicineCount} medicines</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-navy-700 tabular-nums">
                        {patient.adherenceRate}% adherence
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Badge
                    tone={PATIENT_STATUS_TONE[patient.status]}
                    dot
                    className="hidden sm:inline-flex"
                  >
                    {patient.status}
                  </Badge>
                  <ChevronRight
                    className={cn(
                      'h-4 w-4 transition-transform',
                      isSelected
                        ? 'translate-x-0.5 text-emerald-600'
                        : 'text-navy-400',
                    )}
                    aria-hidden="true"
                  />
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
