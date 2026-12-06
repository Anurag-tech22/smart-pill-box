import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  Plus,
  Search,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import { DeleteDeviceDialog } from '../components/devices/DeleteDeviceDialog'
import { DeviceDetailDrawer } from '../components/devices/DeviceDetailDrawer'
import { DeviceFormModal } from '../components/devices/DeviceFormModal'
import { DeviceOverviewCard } from '../components/devices/DeviceOverviewCard'
import { PageContainer } from '../components/layout/PageContainer'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import {
  buildCompartmentsForPatient,
  getDeviceHealthStatus,
  getWifiDbmLabel,
  INITIAL_DEVICES,
} from '../data/devicesMockData'
import { INITIAL_PATIENTS } from '../data/patientsMockData'
import type {
  CompartmentSensorStatus,
  DeviceConnectionStatus,
  DeviceFormValues,
  DeviceHealthStatus,
  SmartPillBoxDevice,
} from '../types/device'
import { cn } from '../utils/cn'

type ConnectionFilter = 'All' | DeviceConnectionStatus
type HealthFilter = 'All' | DeviceHealthStatus

type FormModalState =
  | { open: false }
  | { open: true; mode: 'add'; key: string }
  | { open: true; mode: 'edit'; device: SmartPillBoxDevice; key: string }

export function CaregiverDevicesPage() {
  const [devices, setDevices] =
    useState<SmartPillBoxDevice[]>(INITIAL_DEVICES)
  const [searchQuery, setSearchQuery] = useState('')
  const [connectionFilter, setConnectionFilter] =
    useState<ConnectionFilter>('All')
  const [healthFilter, setHealthFilter] = useState<HealthFilter>('All')

  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null)
  const [formModal, setFormModal] = useState<FormModalState>({ open: false })
  const [deleteTarget, setDeleteTarget] =
    useState<SmartPillBoxDevice | null>(null)
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null)

  const patientMap = useMemo(
    () => new Map(INITIAL_PATIENTS.map((patient) => [patient.id, patient])),
    [],
  )

  const selectedDevice = useMemo(
    () => devices.find((d) => d.id === selectedDeviceId) ?? null,
    [devices, selectedDeviceId],
  )

  const stats = useMemo(() => {
    const total = devices.length
    const online = devices.filter(
      (d) => d.connectionStatus === 'Online',
    ).length
    const offline = devices.filter(
      (d) => d.connectionStatus === 'Offline',
    ).length
    const attention = devices.filter(
      (d) => getDeviceHealthStatus(d) !== 'Normal',
    ).length

    return { total, online, offline, attention }
  }, [devices])

  const filteredDevices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return devices.filter((device) => {
      if (
        connectionFilter !== 'All' &&
        device.connectionStatus !== connectionFilter
      ) {
        return false
      }
      if (
        healthFilter !== 'All' &&
        getDeviceHealthStatus(device) !== healthFilter
      ) {
        return false
      }
      if (!query) return true
      const patientName = device.patientId
        ? (patientMap.get(device.patientId)?.fullName.toLowerCase() ?? '')
        : ''
      return (
        device.deviceId.toLowerCase().includes(query) ||
        device.deviceName.toLowerCase().includes(query) ||
        patientName.includes(query)
      )
    })
  }, [devices, connectionFilter, healthFilter, searchQuery, patientMap])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    connectionFilter !== 'All' ||
    healthFilter !== 'All'

  const handleClearFilters = () => {
    setSearchQuery('')
    setConnectionFilter('All')
    setHealthFilter('All')
  }

  const handleFormSubmit = (values: DeviceFormValues) => {
    if (!formModal.open) return

    const normalizedId = values.deviceId.trim().toUpperCase()
    const patientId = values.patientId ? values.patientId : null
    const battery = Math.round(Number(values.batteryPercent))

    if (formModal.mode === 'add') {
      const newDevice: SmartPillBoxDevice = {
        id: `dev-${Date.now()}`,
        deviceId: normalizedId,
        deviceName: values.deviceName.trim(),
        patientId,
        connectionStatus: values.connectionStatus,
        batteryPercent: battery,
        wifiSignal: values.wifiSignal,
        wifiDbmLabel: getWifiDbmLabel(values.wifiSignal),
        firmwareVersion: values.firmwareVersion.trim(),
        lastSync: 'Demo Snapshot',
        lastSeen: 'Demo Snapshot',
        syncOverdue: values.connectionStatus === 'Offline',
        compartments: buildCompartmentsForPatient(patientId),
        activityLogs: [
          {
            id: `dl-${Date.now()}`,
            type:
              values.connectionStatus === 'Online'
                ? 'Device connected'
                : 'Device disconnected',
            timestamp: 'Demo Entry',
            detail: `Demonstration device ${normalizedId} added to local state.`,
          },
        ],
      }

      setDevices((prev) => [newDevice, ...prev])
      setFormModal({ open: false })
      setFeedbackBanner(
        `Added demonstration device ${newDevice.deviceName} (${newDevice.deviceId}).`,
      )
      return
    }

    const editingId = formModal.device.id
    setDevices((prev) =>
      prev.map((item) => {
        if (item.id !== editingId) return item
        const patientChanged = item.patientId !== patientId
        return {
          ...item,
          deviceId: normalizedId,
          deviceName: values.deviceName.trim(),
          patientId,
          firmwareVersion: values.firmwareVersion.trim(),
          connectionStatus: values.connectionStatus,
          batteryPercent: battery,
          wifiSignal: values.wifiSignal,
          wifiDbmLabel: getWifiDbmLabel(values.wifiSignal),
          compartments: patientChanged
            ? buildCompartmentsForPatient(patientId)
            : item.compartments,
        }
      }),
    )
    setFormModal({ open: false })
    setFeedbackBanner(`Updated demonstration device ${normalizedId}.`)
  }

  const handleToggleConnection = (deviceId: string) => {
    setDevices((prev) =>
      prev.map((device) => {
        if (device.id !== deviceId) return device
        const nextStatus: DeviceConnectionStatus =
          device.connectionStatus === 'Online' ? 'Offline' : 'Online'
        const nextWifi =
          nextStatus === 'Offline'
            ? 'None'
            : device.wifiSignal === 'None'
              ? 'Strong'
              : device.wifiSignal

        return {
          ...device,
          connectionStatus: nextStatus,
          wifiSignal: nextWifi,
          wifiDbmLabel: getWifiDbmLabel(nextWifi),
          syncOverdue: nextStatus === 'Offline' ? true : false,
          lastSeen: nextStatus === 'Online' ? 'Demo · Just toggled' : device.lastSeen,
          lastSync: nextStatus === 'Online' ? 'Demo · Synced' : device.lastSync,
          activityLogs: [
            {
              id: `dl-${Date.now()}`,
              type:
                nextStatus === 'Online'
                  ? 'Device connected'
                  : 'Device disconnected',
              timestamp: 'Demo Simulation',
              detail: `Local UI simulated ${nextStatus.toLowerCase()} transition.`,
            },
            ...device.activityLogs,
          ],
        }
      }),
    )
  }

  const handleSimulateBattery = (deviceId: string, nextBattery: number) => {
    setDevices((prev) =>
      prev.map((device) => {
        if (device.id !== deviceId) return device
        return {
          ...device,
          batteryPercent: nextBattery,
          activityLogs: [
            {
              id: `dl-${Date.now()}`,
              type:
                nextBattery < 25 ? 'Battery warning' : 'Synchronization completed',
              timestamp: 'Demo Simulation',
              detail: `Local UI simulated battery level at ${nextBattery}%.`,
            },
            ...device.activityLogs,
          ],
        }
      }),
    )
  }

  const handleAssignPatient = (deviceId: string, patientId: string | null) => {
    const patientName = patientId
      ? (patientMap.get(patientId)?.fullName ?? 'selected patient')
      : null

    setDevices((prev) =>
      prev.map((device) => {
        if (device.id !== deviceId) return device
        return {
          ...device,
          patientId,
          compartments: buildCompartmentsForPatient(patientId),
          activityLogs: [
            {
              id: `dl-${Date.now()}`,
              type: 'Synchronization completed',
              timestamp: 'Demo Entry',
              detail: patientName
                ? `Assigned demonstration device to ${patientName}.`
                : 'Unassigned demonstration device from patient.',
            },
            ...device.activityLogs,
          ],
        }
      }),
    )
    setFeedbackBanner(
      patientName
        ? `Assigned device to ${patientName}.`
        : 'Device unassigned from patient.',
    )
  }

  const handleSetCompartmentSensor = (
    deviceId: string,
    compartmentNumber: number,
    sensorStatus: CompartmentSensorStatus,
  ) => {
    setDevices((prev) =>
      prev.map((device) => {
        if (device.id !== deviceId) return device
        return {
          ...device,
          compartments: device.compartments.map((comp) =>
            comp.compartmentNumber === compartmentNumber
              ? { ...comp, sensorStatus }
              : comp,
          ),
          activityLogs:
            sensorStatus === 'Open'
              ? [
                  {
                    id: `dl-${Date.now()}`,
                    type: 'Compartment opened',
                    timestamp: 'Demo Simulation',
                    detail: `Compartment #${compartmentNumber} sensor toggled to Open (access event only, not ingestion proof).`,
                  },
                  ...device.activityLogs,
                ]
              : device.activityLogs,
        }
      }),
    )
  }

  const handleConfirmDelete = (device: SmartPillBoxDevice) => {
    setDevices((prev) => prev.filter((item) => item.id !== device.id))
    if (selectedDeviceId === device.id) {
      setSelectedDeviceId(null)
    }
    setDeleteTarget(null)
    setFeedbackBanner(`Removed demonstration device ${device.deviceId}.`)
  }

  return (
    <PageContainer
      eyebrow="Clinical Monitoring · DEMONSTRATION DATA"
      breadcrumbs={['Caregiver', 'Clinical Monitoring', 'Device Status']}
      title="Smart Pill Box Devices"
      description="Monitor connected pill boxes, device health, and compartment status."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone="amber" dot>
            DEMONSTRATION DATA
          </Badge>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() =>
              setFormModal({
                open: true,
                mode: 'add',
                key: `add-dev-${Date.now()}`,
              })
            }
          >
            Add Device
          </Button>
        </div>
      }
    >
      {/* Explicit Demonstration Disclaimer */}
      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-navy-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <p>
          <strong className="font-semibold text-navy-900">
            DEMONSTRATION DATA:
          </strong>{' '}
          All device statuses, battery levels, Wi-Fi signals, compartment sensor
          readings, and activity logs run purely in local React state and do not
          control real hardware. A compartment opening is not proof that
          medicine was swallowed.
        </p>
      </div>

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

      {/* Summary Statistics */}
      <section aria-label="Device summary cards">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Total Devices"
            value={stats.total}
            supportingText="Demonstration smart boxes"
            trendLabel="7-compartment units"
            icon={Cpu}
            tone="navy"
          />
          <StatCard
            label="Online Devices"
            value={stats.online}
            supportingText="Active demo connection"
            trendLabel={`${stats.total > 0 ? Math.round((stats.online / stats.total) * 100) : 0}% online`}
            icon={Wifi}
            tone="emerald"
          />
          <StatCard
            label="Offline Devices"
            value={stats.offline}
            supportingText="Disconnected in demo state"
            trendLabel={stats.offline > 0 ? 'Check Wi-Fi link' : 'All online'}
            icon={WifiOff}
            tone={stats.offline > 0 ? 'rose' : 'emerald'}
          />
          <StatCard
            label="Devices Requiring Attention"
            value={stats.attention}
            supportingText="Warnings or critical alerts"
            trendLabel={stats.attention > 0 ? 'Review telemetry' : 'Healthy'}
            icon={AlertTriangle}
            tone={stats.attention > 0 ? 'amber' : 'emerald'}
          />
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <Card padding="md" className="mt-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <label htmlFor="device-search" className="sr-only">
              Search devices by ID, patient, or name
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400"
              aria-hidden="true"
            />
            <input
              id="device-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search device ID, patient, or name..."
              className="focus-ring h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-9 pl-9 text-sm text-navy-900 placeholder:text-navy-400 transition-colors focus:border-emerald-500 focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="focus-ring absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-navy-400 hover:bg-slate-200/70 hover:text-navy-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Filter by connection status"
              className="flex items-center gap-1 rounded-xl bg-slate-100 p-1"
            >
              {(['All', 'Online', 'Offline'] as const).map((status) => {
                const active = connectionFilter === status
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setConnectionFilter(status)}
                    aria-pressed={active}
                    className={cn(
                      'focus-ring rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer',
                      active
                        ? 'bg-white text-navy-900 shadow-2xs'
                        : 'text-navy-600 hover:text-navy-900',
                    )}
                  >
                    {status}
                  </button>
                )
              })}
            </div>

            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700">
              <span className="text-navy-500">Health:</span>
              <select
                aria-label="Filter by health status"
                value={healthFilter}
                onChange={(e) =>
                  setHealthFilter(e.target.value as HealthFilter)
                }
                className="focus-ring bg-transparent text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <option value="All">All Health States</option>
                <option value="Normal">Normal</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
              </select>
            </label>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Device Overview Cards Grid */}
      <section aria-label="Device overview cards" className="mt-6">
        {filteredDevices.length === 0 ? (
          <Card padding="lg" className="text-center">
            <p className="text-sm font-semibold text-navy-900">
              No matching demonstration devices
            </p>
            <p className="mt-1 text-xs text-navy-500">
              {devices.length === 0
                ? 'Add a demonstration device to inspect compartments and telemetry.'
                : 'Try adjusting your search query, Online/Offline toggle, or health filter.'}
            </p>
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={handleClearFilters}
              >
                Clear filters
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredDevices.map((device) => (
              <DeviceOverviewCard
                key={device.id}
                device={device}
                patient={
                  device.patientId
                    ? (patientMap.get(device.patientId) ?? null)
                    : null
                }
                onSelect={(selected) => setSelectedDeviceId(selected.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Device Detail Drawer */}
      <DeviceDetailDrawer
        key={selectedDevice?.id ?? 'closed'}
        device={selectedDevice}
        patients={INITIAL_PATIENTS}
        patientMap={patientMap}
        onClose={() => setSelectedDeviceId(null)}
        onEdit={(device) =>
          setFormModal({
            open: true,
            mode: 'edit',
            device,
            key: `edit-dev-${device.id}`,
          })
        }
        onRequestDelete={(device) => setDeleteTarget(device)}
        onToggleConnection={handleToggleConnection}
        onSimulateBattery={handleSimulateBattery}
        onAssignPatient={handleAssignPatient}
        onSetCompartmentSensor={handleSetCompartmentSensor}
      />

      {/* Add / Edit Device Modal */}
      {formModal.open && (
        <DeviceFormModal
          key={formModal.key}
          isOpen={formModal.open}
          mode={formModal.mode}
          patients={INITIAL_PATIENTS}
          existingDeviceIds={devices.map((d) => d.deviceId)}
          initialDevice={formModal.mode === 'edit' ? formModal.device : null}
          onClose={() => setFormModal({ open: false })}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Remove Confirmation Dialog */}
      <DeleteDeviceDialog
        device={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </PageContainer>
  )
}
