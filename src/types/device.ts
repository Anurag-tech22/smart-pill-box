export type DeviceConnectionStatus = 'Online' | 'Offline'

export type WifiSignalStrength = 'Strong' | 'Good' | 'Weak' | 'None'

export type DeviceHealthStatus = 'Normal' | 'Warning' | 'Critical'

export type CompartmentSensorStatus = 'Open' | 'Closed' | 'Unknown'

export type DeviceActivityEventType =
  | 'Device connected'
  | 'Synchronization completed'
  | 'Compartment opened'
  | 'Battery warning'
  | 'Device disconnected'

export type DeviceWarningType =
  | 'Low battery'
  | 'Offline device'
  | 'Weak Wi-Fi signal'
  | 'Synchronization overdue'
  | 'Unknown compartment sensor status'

export interface DeviceCompartment {
  compartmentNumber: number // 1..7
  medicineId: string | null
  medicineName: string | null
  medicineStrength: string | null
  nextScheduledDose: string
  sensorStatus: CompartmentSensorStatus
}

export interface DeviceActivityLogItem {
  id: string
  type: DeviceActivityEventType
  timestamp: string
  detail: string
}

export interface SmartPillBoxDevice {
  id: string
  deviceId: string
  deviceName: string
  patientId: string | null
  connectionStatus: DeviceConnectionStatus
  batteryPercent: number
  wifiSignal: WifiSignalStrength
  wifiDbmLabel: string
  firmwareVersion: string
  lastSync: string
  lastSeen: string
  syncOverdue: boolean
  compartments: DeviceCompartment[]
  activityLogs: DeviceActivityLogItem[]
}

export interface DeviceFormValues {
  deviceId: string
  deviceName: string
  patientId: string
  firmwareVersion: string
  connectionStatus: DeviceConnectionStatus
  batteryPercent: string
  wifiSignal: WifiSignalStrength
}
