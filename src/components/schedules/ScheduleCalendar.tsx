import { useMemo } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Pill,
} from 'lucide-react'
import {
  ALL_WEEKDAYS,
  buildCalendarEventsForDate,
  getWeekDates,
  getMonthGridDates,
} from '../../data/schedulesMockData'
import type { MedicineRecord } from '../../types/medicine'
import type { PatientRecord } from '../../types/patient'
import type {
  CalendarEventStatus,
  CalendarScheduleEvent,
  CalendarViewMode,
  MedicationScheduleRecord,
} from '../../types/schedule'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'

export interface ScheduleCalendarProps {
  viewMode: CalendarViewMode
  onViewModeChange: (mode: CalendarViewMode) => void
  focusDate: string
  todayIso: string
  onSelectDate: (dateIso: string) => void
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  schedules: MedicationScheduleRecord[]
  patientMap: Map<string, PatientRecord>
  medicineMap: Map<string, MedicineRecord>
  onSelectEvent: (event: CalendarScheduleEvent) => void
}

const EVENT_PILL_STYLES: Record<CalendarEventStatus, string> = {
  Taken:
    'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80',
  Upcoming: 'border-sky-200 bg-sky-50 text-navy-800 hover:bg-sky-100/80',
  Missed: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100/80',
  Paused: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/80',
  Completed:
    'border-slate-200 bg-slate-100 text-navy-600 hover:bg-slate-200/70',
}

const EVENT_DOT_STYLES: Record<CalendarEventStatus, string> = {
  Taken: 'bg-emerald-500',
  Upcoming: 'bg-sky-500',
  Missed: 'bg-rose-500',
  Paused: 'bg-amber-500',
  Completed: 'bg-slate-400',
}

const EVENT_BADGE_TONE: Record<CalendarEventStatus, BadgeTone> = {
  Taken: 'emerald',
  Upcoming: 'navy',
  Missed: 'rose',
  Paused: 'amber',
  Completed: 'neutral',
}

function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function getHeaderTitle(viewMode: CalendarViewMode, focusDate: string): string {
  const date = parseIsoDate(focusDate)
  if (viewMode === 'month') {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
    }).format(date)
  }

  if (viewMode === 'day') {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date)
  }

  const weekDates = getWeekDates(focusDate)
  const start = parseIsoDate(weekDates[0])
  const end = parseIsoDate(weekDates[6])
  const startFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(start)
  const endFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(end)
  return `${startFmt} – ${endFmt}`
}

export function ScheduleCalendar({
  viewMode,
  onViewModeChange,
  focusDate,
  todayIso,
  onSelectDate,
  onPrev,
  onNext,
  onToday,
  schedules,
  patientMap,
  medicineMap,
  onSelectEvent,
}: ScheduleCalendarProps) {
  const monthDates = useMemo(() => getMonthGridDates(focusDate), [focusDate])
  const weekDates = useMemo(() => getWeekDates(focusDate), [focusDate])

  const eventsByDate = useMemo(() => {
    const targetDates =
      viewMode === 'month'
        ? monthDates
        : viewMode === 'week'
          ? weekDates
          : [focusDate]

    const map = new Map<string, CalendarScheduleEvent[]>()
    for (const dateIso of targetDates) {
      map.set(
        dateIso,
        buildCalendarEventsForDate(
          dateIso,
          todayIso,
          schedules,
          patientMap,
          medicineMap,
        ),
      )
    }
    return map
  }, [
    viewMode,
    monthDates,
    weekDates,
    focusDate,
    todayIso,
    schedules,
    patientMap,
    medicineMap,
  ])

  const focusedMonthPrefix = focusDate.slice(0, 7)
  const focusedDayEvents = eventsByDate.get(focusDate) ?? []

  return (
    <Card padding="md" className="flex flex-col">
      {/* Calendar Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={onPrev}
              aria-label={`Previous ${viewMode}`}
              className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-navy-600 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToday}
              className="focus-ring rounded-lg px-2.5 py-1 text-xs font-semibold text-navy-800 hover:bg-slate-100 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label={`Next ${viewMode}`}
              className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-navy-600 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <h2 className="text-base font-bold text-navy-900 sm:text-lg">
            {getHeaderTitle(viewMode, focusDate)}
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status Legend */}
          <div className="hidden flex-wrap items-center gap-3 text-[11px] font-medium text-navy-600 xl:flex">
            {(['Taken', 'Upcoming', 'Missed', 'Paused', 'Completed'] as const).map(
              (status) => (
                <span key={status} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-2 w-2 rounded-full',
                      EVENT_DOT_STYLES[status],
                    )}
                  />
                  {status}
                </span>
              ),
            )}
          </div>

          {/* Month / Week / Day View Switcher */}
          <div
            role="group"
            aria-label="Calendar view mode"
            className="inline-flex rounded-xl bg-slate-100 p-1"
          >
            {(['month', 'week', 'day'] as const).map((mode) => {
              const active = viewMode === mode
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onViewModeChange(mode)}
                  aria-pressed={active}
                  className={cn(
                    'focus-ring rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all cursor-pointer',
                    active
                      ? 'bg-white text-navy-900 shadow-2xs'
                      : 'text-navy-600 hover:text-navy-900',
                  )}
                >
                  {mode}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* MONTH VIEW */}
      {viewMode === 'month' && (
        <div className="mt-4">
          {/* Desktop / Tablet Month Grid */}
          <div className="hidden sm:block">
            <div className="grid grid-cols-7 border-b border-slate-200 pb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-navy-500">
              {ALL_WEEKDAYS.map((day) => (
                <div key={day}>{day}</div>
              ))}
            </div>

            <div className="mt-2 grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
              {monthDates.map((dateIso) => {
                const events = eventsByDate.get(dateIso) ?? []
                const isCurrentMonth = dateIso.startsWith(focusedMonthPrefix)
                const isToday = dateIso === todayIso
                const isSelected = dateIso === focusDate
                const dayNum = Number(dateIso.slice(8, 10))
                const visibleEvents = events.slice(0, 3)
                const extraCount = events.length - visibleEvents.length

                return (
                  <div
                    key={dateIso}
                    className={cn(
                      'flex min-h-[112px] flex-col p-2 transition-colors',
                      isCurrentMonth ? 'bg-white' : 'bg-slate-50/75',
                      isSelected && 'ring-1 ring-inset ring-emerald-400',
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDate(dateIso)
                          onViewModeChange('day')
                        }}
                        className={cn(
                          'focus-ring inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums cursor-pointer',
                          isToday
                            ? 'bg-emerald-600 text-white'
                            : isCurrentMonth
                              ? 'text-navy-900 hover:bg-slate-100'
                              : 'text-navy-400 hover:bg-slate-100',
                        )}
                        aria-label={`View day ${dateIso}`}
                      >
                        {dayNum}
                      </button>

                      {events.length > 0 && (
                        <span className="text-[10px] font-medium text-navy-400 tabular-nums">
                          {events.length}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 space-y-1">
                      {visibleEvents.map((event) => (
                        <button
                          key={event.eventId}
                          type="button"
                          onClick={() => onSelectEvent(event)}
                          className={cn(
                            'focus-ring flex w-full items-center gap-1 rounded-md border px-1.5 py-0.5 text-left text-[11px] font-medium transition-colors cursor-pointer',
                            EVENT_PILL_STYLES[event.eventStatus],
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-1.5 w-1.5 shrink-0 rounded-full',
                              EVENT_DOT_STYLES[event.eventStatus],
                            )}
                          />
                          <span className="shrink-0 font-semibold tabular-nums">
                            {event.time24}
                          </span>
                          <span className="truncate">{event.medicineName}</span>
                        </button>
                      ))}

                      {extraCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectDate(dateIso)
                            onViewModeChange('day')
                          }}
                          className="focus-ring w-full rounded px-1 py-0.5 text-left text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                        >
                          +{extraCount} more
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Mobile Compact Month Picker + Day Event List */}
          <div className="space-y-4 sm:hidden">
            <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-navy-500">
              {ALL_WEEKDAYS.map((day) => (
                <div key={day} className="py-1">
                  {day.slice(0, 1)}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthDates.map((dateIso) => {
                const events = eventsByDate.get(dateIso) ?? []
                const isCurrentMonth = dateIso.startsWith(focusedMonthPrefix)
                const isToday = dateIso === todayIso
                const isSelected = dateIso === focusDate
                const dayNum = Number(dateIso.slice(8, 10))

                return (
                  <button
                    key={dateIso}
                    type="button"
                    onClick={() => onSelectDate(dateIso)}
                    className={cn(
                      'focus-ring flex flex-col items-center justify-center rounded-xl border py-2 text-xs font-semibold tabular-nums cursor-pointer',
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : isToday
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : isCurrentMonth
                            ? 'border-slate-200 bg-white text-navy-800'
                            : 'border-transparent bg-slate-50 text-navy-400',
                    )}
                  >
                    <span>{dayNum}</span>
                    {events.length > 0 && (
                      <span className="mt-1 flex items-center gap-0.5">
                        {events.slice(0, 3).map((ev) => (
                          <span
                            key={ev.eventId}
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              EVENT_DOT_STYLES[ev.eventStatus],
                            )}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-navy-700">
                {getHeaderTitle('day', focusDate)} ({focusedDayEvents.length} doses)
              </p>
              {focusedDayEvents.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center text-xs text-navy-500">
                  No doses scheduled for this day.
                </p>
              ) : (
                <ul className="space-y-2">
                  {focusedDayEvents.slice(0, 8).map((event) => (
                    <li key={event.eventId}>
                      <button
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        className={cn(
                          'focus-ring flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs cursor-pointer',
                          EVENT_PILL_STYLES[event.eventStatus],
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold">
                            {event.timeLabel} · {event.medicineName}
                          </p>
                          <p className="truncate opacity-80">
                            {event.patientName} ({event.doseAmount})
                          </p>
                        </div>
                        <Badge tone={EVENT_BADGE_TONE[event.eventStatus]}>
                          {event.eventStatus}
                        </Badge>
                      </button>
                    </li>
                  ))}
                  {focusedDayEvents.length > 8 && (
                    <li>
                      <button
                        type="button"
                        onClick={() => onViewModeChange('day')}
                        className="focus-ring w-full rounded-xl border border-slate-200 bg-slate-50 py-2 text-center text-xs font-semibold text-emerald-700 cursor-pointer"
                      >
                        View all {focusedDayEvents.length} doses in Day view
                      </button>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {viewMode === 'week' && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {weekDates.map((dateIso) => {
            const events = eventsByDate.get(dateIso) ?? []
            const isToday = dateIso === todayIso
            const parsed = parseIsoDate(dateIso)
            const dayName = new Intl.DateTimeFormat('en-US', {
              weekday: 'short',
            }).format(parsed)
            const dayNumber = parsed.getDate()

            return (
              <div
                key={dateIso}
                className={cn(
                  'flex flex-col rounded-xl border p-2.5',
                  isToday
                    ? 'border-emerald-300 bg-emerald-50/30'
                    : 'border-slate-200 bg-slate-50/50',
                )}
              >
                <div className="mb-2.5 flex items-center justify-between border-b border-slate-200/80 pb-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDate(dateIso)
                      onViewModeChange('day')
                    }}
                    className="focus-ring flex items-center gap-1.5 rounded text-left cursor-pointer"
                  >
                    <span className="text-xs font-semibold text-navy-600">
                      {dayName}
                    </span>
                    <span
                      className={cn(
                        'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                        isToday
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white text-navy-900',
                      )}
                    >
                      {dayNumber}
                    </span>
                  </button>
                  <span className="text-[11px] font-medium text-navy-500 tabular-nums">
                    {events.length}
                  </span>
                </div>

                {events.length === 0 ? (
                  <p className="py-4 text-center text-[11px] text-navy-400">
                    No doses
                  </p>
                ) : (
                  <div className="max-h-72 space-y-1.5 overflow-y-auto pr-0.5">
                    {events.map((event) => (
                      <button
                        key={event.eventId}
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        className={cn(
                          'focus-ring w-full rounded-lg border px-2 py-1.5 text-left text-[11px] transition-colors cursor-pointer',
                          EVENT_PILL_STYLES[event.eventStatus],
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold tabular-nums">
                            {event.timeLabel}
                          </span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              EVENT_DOT_STYLES[event.eventStatus],
                            )}
                          />
                        </div>
                        <p className="mt-0.5 truncate font-semibold">
                          {event.medicineName}
                        </p>
                        <p className="truncate opacity-80">{event.patientName}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* DAY VIEW */}
      {viewMode === 'day' && (
        <div className="mt-4">
          {focusedDayEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center">
              <Pill className="h-8 w-8 text-navy-400" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-semibold text-navy-900">
                No scheduled doses on this date
              </p>
              <p className="mt-1 text-xs text-navy-500">
                Use the navigation arrows or Add Schedule to plan routines for
                this day.
              </p>
            </div>
          ) : (
            <ul
              className="grid grid-cols-1 gap-2.5 md:grid-cols-2"
              aria-label="Daily schedule events"
            >
              {focusedDayEvents.map((event) => (
                <li key={event.eventId}>
                  <button
                    type="button"
                    onClick={() => onSelectEvent(event)}
                    className={cn(
                      'focus-ring flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer',
                      EVENT_PILL_STYLES[event.eventStatus],
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/90 text-xs font-bold text-navy-900 border border-slate-200/80">
                        {event.patientInitials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {event.medicineName}{' '}
                          <span className="font-normal text-navy-600">
                            {event.medicineStrength} · {event.doseAmount}
                          </span>
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-navy-600">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="font-semibold tabular-nums">
                            {event.timeLabel}
                          </span>
                          <span>·</span>
                          <span className="truncate">{event.patientName}</span>
                        </p>
                      </div>
                    </div>

                    <Badge tone={EVENT_BADGE_TONE[event.eventStatus]} dot>
                      {event.eventStatus}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Compact legend for smaller screens */}
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[11px] font-medium text-navy-600 xl:hidden">
        {(['Taken', 'Upcoming', 'Missed', 'Paused', 'Completed'] as const).map(
          (status) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn('h-2 w-2 rounded-full', EVENT_DOT_STYLES[status])}
              />
              {status}
            </span>
          ),
        )}
      </div>
    </Card>
  )
}
