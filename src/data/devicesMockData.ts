import { INITIAL_MEDICINES } from './medicinesMockData'
import { INITIAL_SCHEDULES, formatTime24To12 } from './schedulesMockData'
import type {
  CompartmentSensorStatus,
  DeviceCompartment,
  DeviceHealthStatus,
  DeviceWarningType,
  SmartPillBoxDevice,
  WifiSignalStrength,
} from '../types/device'

export function getWifiDbmLabel(signal: WifiSignalStrength): string {
  switch (signal) {
    case 'Strong':
      return '-52 dBm'
    case 'Good':
      return '-63 dBm'
    case 'Weak':
      return '-84 dBm'
    case 'None':
      return 'No signal'
  }
}

export function buildCompartmentsForPatient(
  patientId: string | null,
  overrides?: Partial<Record<number, CompartmentSensorStatus>>,
): DeviceCompartment[] {
  const patientMeds = patientId
    ? INITIAL_MEDICINES.filter((m) => m.patientId === patientId)
    : []
  const patientSchedules = patientId
    ? INITIAL_SCHEDULES.filter(
        (s) => s.patientId === patientId && s.status === 'Active',
      )
    : []

  const slots: DeviceCompartment[] = []

  for (let num = 1; num <= 7; num++) {
    const med = patientMeds[num - 1] ?? null
    const matchingSchedule = med
      ? patientSchedules.find((s) => s.medicineId === med.id)
      : undefined
    const nextSlot = matchingSchedule?.times[0]
      ? formatTime24To12(matchingSchedule.times[0])
      : med?.scheduleSlots[0] ?? 'Not scheduled'

    slots.push({
      compartmentNumber: num,
      medicineId: med?.id ?? null,
      medicineName: med?.name ?? null,
      medicineStrength: med?.strength ?? null,
      nextScheduledDose: med ? nextSlot : 'Empty slot',
      sensorStatus: overrides?.[num] ?? 'Closed',
    })
  }

  return slots
}

export function getDeviceWarnings(
  device: SmartPillBoxDevice,
): DeviceWarningType[] {
  const warnings: DeviceWarningType[] = []

  if (device.batteryPercent < 25) {
    warnings.push('Low battery')
  }
  if (device.connectionStatus === 'Offline') {
    warnings.push('Offline device')
  }
  if (device.wifiSignal === 'Weak' || device.wifiSignal === 'None') {
    warnings.push('Weak Wi-Fi signal')
  }
  if (device.syncOverdue) {
    warnings.push('Synchronization overdue')
  }
  if (device.compartments.some((c) => c.sensorStatus === 'Unknown')) {
    warnings.push('Unknown compartment sensor status')
  }

  return warnings
}

export function getDeviceHealthStatus(
  device: SmartPillBoxDevice,
): DeviceHealthStatus {
  const warnings = getDeviceWarnings(device)
  if (warnings.length === 0) return 'Normal'

  if (
    device.batteryPercent < 15 ||
    (device.connectionStatus === 'Offline' && device.patientId !== null) ||
    warnings.length >= 2
  ) {
    return 'Critical'
  }

  return 'Warning'
}

export const INITIAL_DEVICES: SmartPillBoxDevice[] = [
  {
    id: 'dev-spb-04',
    deviceId: 'SPB-04',
    deviceName: "Arthur's Kitchen Pill Box",
    patientId: 'pat-arthur',
    connectionStatus: 'Online',
    batteryPercent: 21,
    wifiSignal: 'Strong',
    wifiDbmLabel: '-54 dBm',
    firmwareVersion: 'v2.4.1',
    lastSync: 'Today · 09:05 AM',
    lastSeen: 'Today · 09:05 AM',
    syncOverdue: false,
    compartments: buildCompartmentsForPatient('pat-arthur', {
      2: 'Open',
    }),
    activityLogs: [
      {
        id: 'dl-04-1',
        type: 'Battery warning',
        timestamp: 'Today · 08:55 AM',
        detail: 'Battery dropped below 25% threshold (21% remaining).',
      },
      {
        id: 'dl-04-2',
        type: 'Compartment opened',
        timestamp: 'Today · 08:11 AM',
        detail:
          'Compartment #2 lid sensor opened (Metformin 500 mg). Access event only.',
      },
      {
        id: 'dl-04-3',
        type: 'Synchronization completed',
        timestamp: 'Today · 09:05 AM',
        detail: 'Routine demonstration state snapshot synced.',
      },
      {
        id: 'dl-04-4',
        type: 'Device connected',
        timestamp: 'Today · 06:00 AM',
        detail: 'Device #SPB-04 connected via home Wi-Fi.',
      },
    ],
  },
  {
    id: 'dev-spb-07',
    deviceId: 'SPB-07',
    deviceName: "Margaret's Bedside Box",
    patientId: 'pat-margaret',
    connectionStatus: 'Online',
    batteryPercent: 14,
    wifiSignal: 'Good',
    wifiDbmLabel: '-64 dBm',
    firmwareVersion: 'v2.4.0',
    lastSync: 'Today · 09:20 AM',
    lastSeen: 'Today · 09:20 AM',
    syncOverdue: false,
    compartments: buildCompartmentsForPatient('pat-margaret', {
      1: 'Unknown',
      2: 'Closed',
    }),
    activityLogs: [
      {
        id: 'dl-07-1',
        type: 'Battery warning',
        timestamp: 'Today · 09:20 AM',
        detail: 'Critical battery level reported at 14%. Charging recommended.',
      },
      {
        id: 'dl-07-2',
        type: 'Compartment opened',
        timestamp: 'Today · 07:35 AM',
        detail:
          'Compartment #2 lid sensor opened (Omeprazole 20 mg). Access event only.',
      },
      {
        id: 'dl-07-3',
        type: 'Synchronization completed',
        timestamp: 'Today · 07:40 AM',
        detail: 'Compartment #1 hinge sensor reported Unknown state.',
      },
    ],
  },
  {
    id: 'dev-spb-11',
    deviceId: 'SPB-11',
    deviceName: "Robert's Countertop Box",
    patientId: 'pat-robert',
    connectionStatus: 'Offline',
    batteryPercent: 68,
    wifiSignal: 'Weak',
    wifiDbmLabel: '-86 dBm',
    firmwareVersion: 'v2.3.8',
    lastSync: 'Today · 07:42 AM',
    lastSeen: 'Today · 07:42 AM',
    syncOverdue: true,
    compartments: buildCompartmentsForPatient('pat-robert'),
    activityLogs: [
      {
        id: 'dl-11-1',
        type: 'Device disconnected',
        timestamp: 'Today · 07:42 AM',
        detail: 'Lost Wi-Fi link after weak signal (-86 dBm); sync overdue.',
      },
      {
        id: 'dl-11-2',
        type: 'Synchronization completed',
        timestamp: 'Today · 07:30 AM',
        detail: 'Morning check-in uploaded prior to disconnect.',
      },
    ],
  },
  {
    id: 'dev-spb-08',
    deviceId: 'SPB-08',
    deviceName: "Clara's Living Room Box",
    patientId: 'pat-clara',
    connectionStatus: 'Online',
    batteryPercent: 76,
    wifiSignal: 'Weak',
    wifiDbmLabel: '-82 dBm',
    firmwareVersion: 'v2.4.1',
    lastSync: 'Yesterday · 08:15 PM',
    lastSeen: 'Today · 09:10 AM',
    syncOverdue: true,
    compartments: buildCompartmentsForPatient('pat-clara'),
    activityLogs: [
      {
        id: 'dl-08-1',
        type: 'Compartment opened',
        timestamp: 'Today · 08:12 AM',
        detail:
          'Compartment #2 accessed during morning check. Sync retry queued.',
      },
      {
        id: 'dl-08-2',
        type: 'Device connected',
        timestamp: 'Today · 09:10 AM',
        detail: 'Heartbeat received with weak Wi-Fi (-82 dBm).',
      },
    ],
  },
  {
    id: 'dev-spb-02',
    deviceId: 'SPB-02',
    deviceName: "Eleanor's Primary Pill Box",
    patientId: 'pat-eleanor',
    connectionStatus: 'Online',
    batteryPercent: 94,
    wifiSignal: 'Strong',
    wifiDbmLabel: '-48 dBm',
    firmwareVersion: 'v2.4.1',
    lastSync: 'Today · 09:25 AM',
    lastSeen: 'Today · 09:25 AM',
    syncOverdue: false,
    compartments: buildCompartmentsForPatient('pat-eleanor'),
    activityLogs: [
      {
        id: 'dl-02-1',
        type: 'Synchronization completed',
        timestamp: 'Today · 09:25 AM',
        detail: 'All 7 compartments verified closed.',
      },
      {
        id: 'dl-02-2',
        type: 'Compartment opened',
        timestamp: 'Today · 08:04 AM',
        detail:
          'Compartment #1 lid sensor opened (Atorvastatin 20 mg). Access event only.',
      },
    ],
  },
  {
    id: 'dev-spb-09',
    deviceId: 'SPB-09',
    deviceName: "David's Morning Dispenser",
    patientId: 'pat-david',
    connectionStatus: 'Online',
    batteryPercent: 88,
    wifiSignal: 'Strong',
    wifiDbmLabel: '-52 dBm',
    firmwareVersion: 'v2.4.1',
    lastSync: 'Today · 09:18 AM',
    lastSeen: 'Today · 09:18 AM',
    syncOverdue: false,
    compartments: buildCompartmentsForPatient('pat-david'),
    activityLogs: [
      {
        id: 'dl-09-1',
        type: 'Synchronization completed',
        timestamp: 'Today · 09:18 AM',
        detail: 'Routine morning telemetry synchronized.',
      },
      {
        id: 'dl-09-2',
        type: 'Compartment opened',
        timestamp: 'Today · 08:33 AM',
        detail:
          'Compartment #1 opened (Amlodipine 5 mg). Access event only.',
      },
    ],
  },
  {
    id: 'dev-spb-05',
    deviceId: 'SPB-05',
    deviceName: "Evelyn's Bedside Dispenser",
    patientId: 'pat-evelyn',
    connectionStatus: 'Online',
    batteryPercent: 81,
    wifiSignal: 'Good',
    wifiDbmLabel: '-61 dBm',
    firmwareVersion: 'v2.4.1',
    lastSync: 'Today · 09:12 AM',
    lastSeen: 'Today · 09:12 AM',
    syncOverdue: false,
    compartments: buildCompartmentsForPatient('pat-evelyn'),
    activityLogs: [
      {
        id: 'dl-05-1',
        type: 'Synchronization completed',
        timestamp: 'Today · 09:12 AM',
        detail: 'Schedule and sensor status synchronized cleanly.',
      },
      {
        id: 'dl-05-2',
        type: 'Compartment opened',
        timestamp: 'Today · 07:32 AM',
        detail:
          'Compartment #1 opened (Levothyroxine 75 mcg). Access event only.',
      },
    ],
  },
  {
    id: 'dev-spb-10',
    deviceId: 'SPB-10',
    deviceName: "Samuel's Study Pill Box",
    patientId: 'pat-samuel',
    connectionStatus: 'Offline',
    batteryPercent: 52,
    wifiSignal: 'None',
    wifiDbmLabel: 'No signal',
    firmwareVersion: 'v2.4.0',
    lastSync: 'Today · 08:15 AM',
    lastSeen: 'Today · 08:15 AM',
    syncOverdue: false,
    compartments: buildCompartmentsForPatient('pat-samuel'),
    activityLogs: [
      {
        id: 'dl-10-1',
        type: 'Device disconnected',
        timestamp: 'Today · 08:15 AM',
        detail: 'Device went offline after morning medication window.',
      },
      {
        id: 'dl-10-2',
        type: 'Compartment opened',
        timestamp: 'Today · 08:10 AM',
        detail:
          'Compartment #1 opened (Clopidogrel 75 mg). Access event only.',
      },
    ],
  },
]
