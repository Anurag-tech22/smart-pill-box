import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  BellRing,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  History,
  Info,
  Pill,
  Utensils,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageContainer } from '../components/layout/PageContainer'
import { ConfirmDoseModal } from '../components/patient/ConfirmDoseModal'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { usePatientPortal } from '../context/usePatientPortal'
import { formatDisplayDate, getLocalIsoDate } from '../data/caregiverMockData'
import { getActiveDemoPatient } from '../data/patientPortalMockData'
import type { BadgeTone } from '../types/navigation'
import type { PatientTodayDose } from '../types/patientPortal'
import { cn } from '../utils/cn'

type TodayFilter = 'All' | 'Upcoming' | 'Taken' | 'Missed'

const STATUS_BADGE_TONE: Record<'Taken' | 'Upcoming' | 'Missed', BadgeTone> = {
  Taken: 'emerald',
  Upcoming: 'navy',
  Missed: 'rose',
}

export function PatientTodayPage() {
  const navigate = useNavigate()
  const todayIso = useMemo(() => getLocalIsoDate(), [])
  const formattedToday = useMemo(() => formatDisplayDate(todayIso), [todayIso])
  const patient = useMemo(() => getActiveDemoPatient(), [])

  const { todayDoses, markDoseAsTaken } = usePatientPortal()
  const [statusFilter, setStatusFilter] = useState<TodayFilter>('All')
  const [confirmTarget, setConfirmTarget] = useState<PatientTodayDose | null>(
    null,
  )
  const [confirmationToast, setConfirmationToast] = useState<string | null>(
    null,
  )

  const stats = useMemo(() => {
    const total = todayDoses.length
    const taken = todayDoses.filter((d) => d.status === 'Taken').length
    const upcoming = todayDoses.filter((d) => d.status === 'Upcoming').length
    const missed = todayDoses.filter((d) => d.status === 'Missed').length
    const progressPercent =
      total > 0 ? Math.round((taken / total) * 100) : 0

    return { total, taken, upcoming, missed, progressPercent }
  }, [todayDoses])

  const upcomingDoses = useMemo(
    () => todayDoses.filter((d) => d.status === 'Upcoming'),
    [todayDoses],
  )

  const filteredTimeline = useMemo(() => {
    if (statusFilter === 'All') return todayDoses
    return todayDoses.filter((d) => d.status === statusFilter)
  }, [todayDoses, statusFilter])

  const handleConfirmDose = (dose: PatientTodayDose) => {
    markDoseAsTaken(dose.id)
    setConfirmTarget(null)
    setConfirmationToast(
      `Logged ${dose.medicineName} ${dose.dosage} (${dose.scheduledTime}) as taken.`,
    )
  }

  return (
    <PageContainer
      eyebrow={`Today · ${formattedToday}`}
      breadcrumbs={['Patient Portal', 'My Daily Care', "Today's Schedule"]}
      title={`Welcome back, ${patient.fullName.split(' ')[0]}`}
      description="Here is your medication schedule and daily progress for today."
      maxWidth="narrow"
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            leftIcon={<BookOpenCheck className="h-4 w-4 text-emerald-600" />}
            onClick={() => navigate('/patient/instructions')}
          >
            Instructions
          </Button>
          <Button
            variant="outline"
            size="md"
            leftIcon={<History className="h-4 w-4 text-emerald-600" />}
            onClick={() => navigate('/patient/history')}
          >
            Dose History
          </Button>
        </div>
      }
    >
      {/* Demonstration Disclaimer */}
      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-navy-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <p>
          <strong className="font-semibold text-navy-900">
            Demonstration View · Smart Box #{patient.boxId}:
          </strong>{' '}
          Your schedule stays aligned with caregiver records in local memory.
          Confirming a dose updates demonstration state only and does not
          replace medical guidance.
        </p>
      </div>

      {confirmationToast && (
        <div
          role="status"
          className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            {confirmationToast}
          </span>
          <button
            type="button"
            onClick={() => setConfirmationToast(null)}
            aria-label="Dismiss confirmation"
            className="focus-ring rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Daily Progress Bar Card */}
      <Card padding="lg" className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Daily Medication Progress
            </p>
            <h2 className="mt-1 text-xl font-bold text-navy-900 tabular-nums">
              {stats.taken} of {stats.total} doses logged today
            </h2>
          </div>
          <Badge
            tone={stats.progressPercent === 100 ? 'emerald' : 'navy'}
            dot
            className="self-start px-3 py-1 text-sm sm:self-center"
          >
            {stats.progressPercent}% Complete
          </Badge>
        </div>

        <div
          role="progressbar"
          aria-valuenow={stats.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Today's medication progress"
          className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${stats.progressPercent}%` }}
          />
        </div>
      </Card>

      {/* Summary Stat Cards */}
      <section aria-label="Today's dose summary">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Total Scheduled"
            value={stats.total}
            supportingText="Today's plan"
            icon={CalendarClock}
            tone="navy"
          />
          <StatCard
            label="Taken"
            value={stats.taken}
            supportingText="Logged today"
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Upcoming"
            value={stats.upcoming}
            supportingText="Coming up next"
            icon={Clock}
            tone="amber"
          />
          <StatCard
            label="Missed"
            value={stats.missed}
            supportingText={stats.missed > 0 ? 'Earlier window' : 'None missed'}
            icon={AlertTriangle}
            tone={stats.missed > 0 ? 'rose' : 'emerald'}
          />
        </div>
      </section>

      {/* Upcoming Dose Reminder Section */}
      <section aria-label="Upcoming dose reminders" className="mt-6">
        <Card padding="lg" className="border-emerald-200/80 bg-emerald-50/30">
          <CardHeader
            title="Upcoming Dose Reminder"
            description="Your next scheduled medication window for today"
            action={
              <Badge tone="emerald" dot>
                {upcomingDoses.length} upcoming
              </Badge>
            }
          />

          {upcomingDoses.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-200 bg-white px-4 py-8 text-center">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" aria-hidden="true" />
              <p className="mt-2.5 text-base font-bold text-navy-900">
                You are all caught up on upcoming doses!
              </p>
              <p className="mt-1 text-sm text-navy-600">
                No remaining reminders are due later today.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {upcomingDoses.map((dose) => (
                <li
                  key={dose.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                      <BellRing className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-bold text-navy-900">
                          {dose.medicineName} {dose.dosage}
                        </p>
                        <Badge tone="navy" dot>
                          {dose.scheduledTime}
                        </Badge>
                        <Badge tone="neutral">{dose.compartment}</Badge>
                      </div>
                      <p className="text-sm text-navy-700">{dose.instructions}</p>
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                        {dose.foodTiming} · {dose.doseAmount}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    leftIcon={<CheckCircle2 className="h-5 w-5" />}
                    onClick={() => setConfirmTarget(dose)}
                    className="shrink-0"
                  >
                    Mark as Taken
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      {/* Timeline of Today's Medicine Schedules */}
      <section aria-label="Today's medicine timeline" className="mt-6">
        <Card padding="lg">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-navy-900">
                Today&apos;s Medicine Schedule
              </h2>
              <p className="text-sm text-navy-600">
                Review each scheduled dose and mark when taken.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter today's doses"
              className="flex flex-wrap items-center gap-1.5"
            >
              {(['All', 'Upcoming', 'Taken', 'Missed'] as const).map((tab) => {
                const active = statusFilter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    aria-pressed={active}
                    className={cn(
                      'focus-ring rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer',
                      active
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50',
                    )}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>
          </div>

          {filteredTimeline.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
              <Pill className="h-8 w-8 text-navy-400" aria-hidden="true" />
              <p className="mt-2.5 text-base font-semibold text-navy-900">
                No {statusFilter.toLowerCase()} doses right now
              </p>
              <p className="mt-1 text-sm text-navy-500">
                Switch back to All to see your complete daily schedule.
              </p>
              <Button
                variant="outline"
                size="md"
                className="mt-4"
                onClick={() => setStatusFilter('All')}
              >
                Show all today
              </Button>
            </div>
          ) : (
            <ol className="mt-5 space-y-3" aria-label="Daily dose timeline">
              {filteredTimeline.map((dose) => (
                <li
                  key={dose.id}
                  className={cn(
                    'flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center',
                    dose.status === 'Taken'
                      ? 'border-emerald-200/80 bg-emerald-50/25'
                      : dose.status === 'Missed'
                        ? 'border-rose-200 bg-rose-50/35'
                        : 'border-slate-200 bg-white',
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex min-w-[84px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-center">
                      <span className="text-sm font-bold text-navy-900 tabular-nums">
                        {dose.scheduledTime}
                      </span>
                      <span className="text-[11px] font-medium text-navy-500">
                        {dose.timeOfDay}
                      </span>
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-navy-900">
                          {dose.medicineName}{' '}
                          <span className="font-semibold text-navy-600">
                            {dose.dosage}
                          </span>
                        </h3>
                        <Badge tone={STATUS_BADGE_TONE[dose.status]} dot>
                          {dose.status}
                        </Badge>
                      </div>

                      <p className="text-sm text-navy-700">{dose.instructions}</p>

                      <p className="text-xs text-navy-500">
                        {dose.doseAmount} · {dose.compartment} · {dose.foodTiming}
                        {dose.recordedAt ? ` · Logged ${dose.recordedAt}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 sm:pl-2">
                    {dose.status === 'Taken' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Logged
                      </span>
                    ) : (
                      <Button
                        variant={dose.status === 'Upcoming' ? 'primary' : 'outline'}
                        size="lg"
                        leftIcon={<CheckCircle2 className="h-4 w-4" />}
                        onClick={() => setConfirmTarget(dose)}
                      >
                        Mark as Taken
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </section>

      <ConfirmDoseModal
        dose={confirmTarget}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleConfirmDose}
      />
    </PageContainer>
  )
}
