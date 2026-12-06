import { useMemo, useState } from 'react'
import {
  AlertOctagon,
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  MailOpen,
  Settings,
  X,
} from 'lucide-react'
import { AlertDetailDrawer } from '../components/alerts/AlertDetailDrawer'
import {
  AlertsFeedCard,
  type AlertCategoryFilter,
  type AlertReadFilter,
  type AlertResolvedFilter,
  type AlertSeverityFilter,
} from '../components/alerts/AlertsFeedCard'
import { DeleteAlertDialog } from '../components/alerts/DeleteAlertDialog'
import { NotificationPreferencesModal } from '../components/alerts/NotificationPreferencesModal'
import { PageContainer } from '../components/layout/PageContainer'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { StatCard } from '../components/ui/StatCard'
import {
  ALERT_CATEGORIES,
  DEFAULT_NOTIFICATION_PREFERENCES,
  INITIAL_ALERTS,
} from '../data/alertsMockData'
import { INITIAL_MEDICINES } from '../data/medicinesMockData'
import { INITIAL_PATIENTS } from '../data/patientsMockData'
import type { AlertRecord, NotificationPreferences } from '../types/alert'

export function CaregiverAlertsPage() {
  const [alerts, setAlerts] = useState<AlertRecord[]>(INITIAL_ALERTS)
  const [categoryFilter, setCategoryFilter] =
    useState<AlertCategoryFilter>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [severityFilter, setSeverityFilter] =
    useState<AlertSeverityFilter>('All')
  const [readFilter, setReadFilter] = useState<AlertReadFilter>('All')
  const [resolvedFilter, setResolvedFilter] =
    useState<AlertResolvedFilter>('All')

  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AlertRecord | null>(null)
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFERENCES,
  )
  const [prefsModalState, setPrefsModalState] = useState<{
    open: boolean
    key: number
  }>({ open: false, key: 0 })
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null)

  const patientMap = useMemo(
    () => new Map(INITIAL_PATIENTS.map((patient) => [patient.id, patient])),
    [],
  )
  const medicineMap = useMemo(
    () => new Map(INITIAL_MEDICINES.map((medicine) => [medicine.id, medicine])),
    [],
  )

  const selectedAlert = useMemo(
    () => alerts.find((a) => a.id === selectedAlertId) ?? null,
    [alerts, selectedAlertId],
  )

  const stats = useMemo(() => {
    const total = alerts.length
    const unread = alerts.filter((a) => !a.isRead).length
    const critical = alerts.filter((a) => a.severity === 'Critical').length
    const activeCritical = alerts.filter(
      (a) => a.severity === 'Critical' && !a.isResolved,
    ).length
    const resolved = alerts.filter((a) => a.isResolved).length

    return { total, unread, critical, activeCritical, resolved }
  }, [alerts])

  const categoryCounts = useMemo(() => {
    const counts: Record<AlertCategoryFilter, number> = {
      All: alerts.length,
      'Missed Dose': 0,
      'Upcoming Reminder': 0,
      'Device Warning': 0,
      'Low Battery': 0,
      'System Notification': 0,
    }
    for (const category of ALERT_CATEGORIES) {
      counts[category] = alerts.filter((a) => a.category === category).length
    }
    return counts
  }, [alerts])

  const filteredAlerts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return alerts.filter((alert) => {
      if (categoryFilter !== 'All' && alert.category !== categoryFilter) {
        return false
      }
      if (severityFilter !== 'All' && alert.severity !== severityFilter) {
        return false
      }
      if (readFilter === 'Unread' && alert.isRead) return false
      if (readFilter === 'Read' && !alert.isRead) return false
      if (resolvedFilter === 'Active' && alert.isResolved) return false
      if (resolvedFilter === 'Resolved' && !alert.isResolved) return false

      if (!query) return true
      const patientName = alert.patientId
        ? (patientMap.get(alert.patientId)?.fullName.toLowerCase() ?? '')
        : ''
      const medicineName = alert.medicineId
        ? (medicineMap.get(alert.medicineId)?.name.toLowerCase() ?? '')
        : ''

      return (
        alert.title.toLowerCase().includes(query) ||
        alert.description.toLowerCase().includes(query) ||
        patientName.includes(query) ||
        medicineName.includes(query)
      )
    })
  }, [
    alerts,
    categoryFilter,
    severityFilter,
    readFilter,
    resolvedFilter,
    searchQuery,
    patientMap,
    medicineMap,
  ])

  const hasActiveFilters =
    categoryFilter !== 'All' ||
    severityFilter !== 'All' ||
    readFilter !== 'All' ||
    resolvedFilter !== 'All' ||
    searchQuery.trim().length > 0

  const handleClearFilters = () => {
    setCategoryFilter('All')
    setSeverityFilter('All')
    setReadFilter('All')
    setResolvedFilter('All')
    setSearchQuery('')
  }

  const handleToggleRead = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((item) =>
        item.id === alertId ? { ...item, isRead: !item.isRead } : item,
      ),
    )
  }

  const handleMarkAllRead = () => {
    if (stats.unread === 0) return
    setAlerts((prev) => prev.map((item) => ({ ...item, isRead: true })))
    setFeedbackBanner('All alerts marked as read.')
  }

  const handleToggleResolved = (alertId: string) => {
    const target = alerts.find((a) => a.id === alertId)
    if (!target) return
    const nextResolved = !target.isResolved

    setAlerts((prev) =>
      prev.map((item) =>
        item.id === alertId
          ? { ...item, isResolved: nextResolved, isRead: true }
          : item,
      ),
    )
    setFeedbackBanner(
      nextResolved
        ? `Resolved alert: "${target.title}".`
        : `Reopened alert: "${target.title}".`,
    )
  }

  const handleConfirmDelete = (alert: AlertRecord) => {
    setAlerts((prev) => prev.filter((item) => item.id !== alert.id))
    if (selectedAlertId === alert.id) {
      setSelectedAlertId(null)
    }
    setDeleteTarget(null)
    setFeedbackBanner(`Removed alert: "${alert.title}".`)
  }

  const handleSavePreferences = (nextPrefs: NotificationPreferences) => {
    setPreferences(nextPrefs)
    setPrefsModalState((prev) => ({ ...prev, open: false }))
    setFeedbackBanner('Local demonstration notification preferences saved.')
  }

  return (
    <PageContainer
      eyebrow={`Clinical Monitoring · Demonstration Alerts`}
      breadcrumbs={['Caregiver', 'Clinical Monitoring', 'Alerts & Notifications']}
      title="Alerts & Notifications"
      description="Monitor missed doses, medication reminders, and device warnings."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone={stats.unread > 0 ? 'rose' : 'emerald'} dot>
            {stats.unread} Unread
          </Badge>
          <Button
            variant="outline"
            size="md"
            disabled={stats.unread === 0}
            leftIcon={<CheckCheck className="h-4 w-4 text-emerald-600" />}
            onClick={handleMarkAllRead}
          >
            Mark All as Read
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Settings className="h-4 w-4" />}
            onClick={() =>
              setPrefsModalState((prev) => ({ open: true, key: prev.key + 1 }))
            }
          >
            Notification Settings
          </Button>
        </div>
      }
    >
      {feedbackBanner && (
        <div
          role="status"
          className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            {feedbackBanner}
          </span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            aria-label="Dismiss notification"
            className="focus-ring rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Alert Summary Cards */}
      <section aria-label="Alert summary cards">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Total Alerts"
            value={stats.total}
            supportingText="Demonstration alert feed"
            trendLabel={
              preferences.quietHoursEnabled
                ? `Quiet ${preferences.quietHoursStart}–${preferences.quietHoursEnd}`
                : 'Quiet hours off'
            }
            icon={BellRing}
            tone="navy"
          />
          <StatCard
            label="Unread Alerts"
            value={stats.unread}
            supportingText="Awaiting caregiver review"
            trendLabel={stats.unread === 0 ? 'Inbox caught up' : 'Review queue'}
            icon={MailOpen}
            tone={stats.unread > 0 ? 'amber' : 'emerald'}
          />
          <StatCard
            label="Critical Alerts"
            value={stats.critical}
            supportingText={`${stats.activeCritical} unresolved critical`}
            trendLabel={stats.activeCritical > 0 ? 'Immediate priority' : 'All resolved'}
            icon={AlertOctagon}
            tone={stats.activeCritical > 0 ? 'rose' : 'emerald'}
          />
          <StatCard
            label="Resolved Alerts"
            value={stats.resolved}
            supportingText="Completed follow-ups"
            trendLabel={`${stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}% resolved`}
            icon={Bell}
            tone="emerald"
          />
        </div>
      </section>

      {/* Alert Categories, Search/Filters, and Feed */}
      <section aria-label="Alerts list and filters" className="mt-6">
        <AlertsFeedCard
          alerts={filteredAlerts}
          totalAlertsCount={alerts.length}
          categoryCounts={categoryCounts}
          patientMap={patientMap}
          medicineMap={medicineMap}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          severityFilter={severityFilter}
          onSeverityFilterChange={setSeverityFilter}
          readFilter={readFilter}
          onReadFilterChange={setReadFilter}
          resolvedFilter={resolvedFilter}
          onResolvedFilterChange={setResolvedFilter}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onSelectAlert={(alert) => setSelectedAlertId(alert.id)}
          onToggleRead={handleToggleRead}
          onToggleResolved={handleToggleResolved}
          onRequestDelete={(alert) => setDeleteTarget(alert)}
        />
      </section>

      {/* Alert Detail Drawer */}
      <AlertDetailDrawer
        alert={selectedAlert}
        patient={
          selectedAlert?.patientId
            ? (patientMap.get(selectedAlert.patientId) ?? null)
            : null
        }
        medicine={
          selectedAlert?.medicineId
            ? (medicineMap.get(selectedAlert.medicineId) ?? null)
            : null
        }
        onClose={() => setSelectedAlertId(null)}
        onToggleRead={handleToggleRead}
        onToggleResolved={handleToggleResolved}
        onDelete={(alert) => setDeleteTarget(alert)}
      />

      {/* Delete Alert Confirmation Dialog */}
      <DeleteAlertDialog
        alert={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Notification Preferences Modal */}
      {prefsModalState.open && (
        <NotificationPreferencesModal
          key={prefsModalState.key}
          isOpen={prefsModalState.open}
          initialPreferences={preferences}
          onClose={() =>
            setPrefsModalState((prev) => ({ ...prev, open: false }))
          }
          onSave={handleSavePreferences}
        />
      )}
    </PageContainer>
  )
}
