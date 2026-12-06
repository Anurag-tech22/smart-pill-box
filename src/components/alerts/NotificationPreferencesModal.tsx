import { useEffect, useState, type FormEvent } from 'react'
import { Info, Volume2, X } from 'lucide-react'
import { DEFAULT_NOTIFICATION_PREFERENCES } from '../../data/alertsMockData'
import type { NotificationPreferences } from '../../types/alert'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'

export interface NotificationPreferencesModalProps {
  isOpen: boolean
  initialPreferences: NotificationPreferences
  onClose: () => void
  onSave: (preferences: NotificationPreferences) => void
}

interface SwitchRowProps {
  label: string
  description: string
  checked: boolean
  onToggle: () => void
}

function PreferenceSwitchRow({
  label,
  description,
  checked,
  onToggle,
}: SwitchRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-navy-900">{label}</p>
        <p className="mt-0.5 text-[11px] text-navy-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={cn(
          'focus-ring relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer',
          checked ? 'bg-emerald-600' : 'bg-slate-300',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  )
}

export function NotificationPreferencesModal({
  isOpen,
  initialPreferences,
  onClose,
  onSave,
}: NotificationPreferencesModalProps) {
  const [prefs, setPrefs] = useState<NotificationPreferences>(
    initialPreferences,
  )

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave(prefs)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-prefs-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-(--shadow-popover)">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2
              id="notification-prefs-title"
              className="text-lg font-bold text-navy-900"
            >
              Notification Preferences
            </h2>
            <p className="mt-0.5 text-xs text-navy-500">
              Configure how alerts appear inside this local caregiver workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification settings"
            className="focus-ring rounded-xl p-1.5 text-navy-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/40 px-3.5 py-2.5 text-[11px] text-navy-700">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>
            Frontend demonstration settings only. Saving updates local React
            state and does not dispatch external emails, SMS, or push alerts.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <PreferenceSwitchRow
            label="Missed-Dose Alerts"
            description="Highlight overdue compartment windows requiring caregiver follow-up."
            checked={prefs.missedDoseAlerts}
            onToggle={() =>
              setPrefs((p) => ({ ...p, missedDoseAlerts: !p.missedDoseAlerts }))
            }
          />

          <PreferenceSwitchRow
            label="Upcoming Dose Reminders"
            description="Show upcoming scheduled compartment cues prior to dose windows."
            checked={prefs.upcomingReminders}
            onToggle={() =>
              setPrefs((p) => ({
                ...p,
                upcomingReminders: !p.upcomingReminders,
              }))
            }
          />

          <PreferenceSwitchRow
            label="Device Warnings"
            description="Surface Wi-Fi heartbeat delays, sync retries, and sensor warnings."
            checked={prefs.deviceWarnings}
            onToggle={() =>
              setPrefs((p) => ({ ...p, deviceWarnings: !p.deviceWarnings }))
            }
          />

          <PreferenceSwitchRow
            label="Low Battery Warnings"
            description="Alert when any smart pill box reports charge below 25%."
            checked={prefs.lowBatteryWarnings}
            onToggle={() =>
              setPrefs((p) => ({
                ...p,
                lowBatteryWarnings: !p.lowBatteryWarnings,
              }))
            }
          />

          {/* Quiet Hours */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-navy-900">
                  Preferred Quiet Hours
                </p>
                <p className="text-[11px] text-navy-500">
                  Suppress non-critical reminder cues overnight.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.quietHoursEnabled}
                aria-label="Preferred Quiet Hours"
                onClick={() =>
                  setPrefs((p) => ({
                    ...p,
                    quietHoursEnabled: !p.quietHoursEnabled,
                  }))
                }
                className={cn(
                  'focus-ring relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer',
                  prefs.quietHoursEnabled ? 'bg-emerald-600' : 'bg-slate-300',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform',
                    prefs.quietHoursEnabled ? 'translate-x-5' : 'translate-x-0',
                  )}
                />
              </button>
            </div>

            {prefs.quietHoursEnabled && (
              <div className="grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-3">
                <div>
                  <label
                    htmlFor="quiet-hours-start"
                    className="block text-[11px] font-semibold text-navy-700"
                  >
                    Start Time
                  </label>
                  <input
                    id="quiet-hours-start"
                    type="time"
                    value={prefs.quietHoursStart}
                    onChange={(e) =>
                      setPrefs((p) => ({
                        ...p,
                        quietHoursStart: e.target.value,
                      }))
                    }
                    className="focus-ring mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-navy-900 tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="quiet-hours-end"
                    className="block text-[11px] font-semibold text-navy-700"
                  >
                    End Time
                  </label>
                  <input
                    id="quiet-hours-end"
                    type="time"
                    value={prefs.quietHoursEnd}
                    onChange={(e) =>
                      setPrefs((p) => ({
                        ...p,
                        quietHoursEnd: e.target.value,
                      }))
                    }
                    className="focus-ring mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-navy-900 tabular-nums"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-navy-900">
                  Notification Sound
                </p>
                <p className="text-[11px] text-navy-500">
                  Play subtle audio cue preference for urgent local alerts.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.soundEnabled}
              aria-label="Notification Sound"
              onClick={() =>
                setPrefs((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
              }
              className={cn(
                'focus-ring relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer',
                prefs.soundEnabled ? 'bg-emerald-600' : 'bg-slate-300',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform',
                  prefs.soundEnabled ? 'translate-x-5' : 'translate-x-0',
                )}
              />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPrefs(DEFAULT_NOTIFICATION_PREFERENCES)}
            >
              Reset Defaults
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Preferences
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
