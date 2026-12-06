export type AlertCategory =
  | 'Missed Dose'
  | 'Upcoming Reminder'
  | 'Device Warning'
  | 'Low Battery'
  | 'System Notification'

export type AlertSeverity = 'Critical' | 'High' | 'Medium' | 'Low'

export interface AlertRecord {
  id: string
  title: string
  description: string
  patientId?: string
  medicineId?: string
  deviceId?: string
  dateLabel: string
  timeLabel: string
  category: AlertCategory
  severity: AlertSeverity
  isRead: boolean
  isResolved: boolean
  recommendedAction: string
}

export interface NotificationPreferences {
  missedDoseAlerts: boolean
  upcomingReminders: boolean
  deviceWarnings: boolean
  lowBatteryWarnings: boolean
  quietHoursEnabled: boolean
  quietHoursStart: string
  quietHoursEnd: string
  soundEnabled: boolean
}
