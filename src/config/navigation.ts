import {
  Activity,
  BellRing,
  BookOpenCheck,
  CalendarClock,
  Clock,
  Cpu,
  FileText,
  History,
  LayoutDashboard,
  Pill,
  Users,
} from 'lucide-react'
import type { NavItemConfig, PortalConfig, PortalRole } from '../types/navigation'

export const PORTAL_CONFIGS: Record<PortalRole, PortalConfig> = {
  caregiver: {
    role: 'caregiver',
    label: 'Caregiver Dashboard',
    shortLabel: 'Caregiver',
    subtitle: 'Clinical monitoring, schedules & alerts',
    basePath: '/caregiver/overview',
    badgeLabel: 'Care Team',
    personaName: 'Sarah Jenkins',
    personaInitials: 'SJ',
    personaMeta: 'Lead Care Coordinator',
  },
  patient: {
    role: 'patient',
    label: 'Patient Portal',
    shortLabel: 'Patient',
    subtitle: 'Simple daily doses & medication guide',
    basePath: '/patient/today',
    badgeLabel: 'Patient Mode',
    personaName: 'Arthur Jenkins',
    personaInitials: 'AJ',
    personaMeta: 'Compartment Box #SPB-04',
  },
}

export const CAREGIVER_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'caregiver-overview',
    label: 'Overview',
    path: '/caregiver/overview',
    description: 'Adherence summary, upcoming doses, and live device health.',
    section: 'Clinical Monitoring',
    icon: LayoutDashboard,
    end: true,
  },
  {
    id: 'caregiver-alerts',
    label: 'Missed-Dose Alerts',
    path: '/caregiver/alerts',
    description: 'Escalated reminders, overdue dose windows, and follow-up actions.',
    section: 'Clinical Monitoring',
    icon: BellRing,
    badge: '3',
    badgeTone: 'rose',
  },
  {
    id: 'caregiver-devices',
    label: 'Device Status',
    path: '/caregiver/devices',
    description: 'Smart pill box battery, connectivity, and compartment sync state.',
    section: 'Clinical Monitoring',
    icon: Cpu,
  },
  {
    id: 'caregiver-patients',
    label: 'Patients',
    path: '/caregiver/patients',
    description: 'Manage patient profiles, caregivers, and assigned pill boxes.',
    section: 'Care Management',
    icon: Users,
  },
  {
    id: 'caregiver-medicines',
    label: 'Medicines',
    path: '/caregiver/medicines',
    description: 'Medication inventory, dosage strengths, and intake instructions.',
    section: 'Care Management',
    icon: Pill,
  },
  {
    id: 'caregiver-schedules',
    label: 'Schedules',
    path: '/caregiver/schedules',
    description: 'Time slots, compartment assignments, and daily dosing windows.',
    section: 'Care Management',
    icon: CalendarClock,
  },
  {
    id: 'caregiver-adherence',
    label: 'Adherence Tracking',
    path: '/caregiver/adherence',
    description: 'Weekly and monthly compliance trends across patients and regimens.',
    section: 'Insights',
    icon: Activity,
  },
  {
    id: 'caregiver-reports',
    label: 'Reports & History',
    path: '/caregiver/reports',
    description: 'Chronological dose logs and exportable clinical summaries.',
    section: 'Insights',
    icon: FileText,
  },
]

export const PATIENT_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'patient-today',
    label: "Today's Schedule",
    path: '/patient/today',
    description: 'Your medication windows and upcoming reminders for today.',
    section: 'My Daily Care',
    icon: Clock,
    end: true,
  },
  {
    id: 'patient-instructions',
    label: 'Medicine Instructions',
    path: '/patient/instructions',
    description: 'Clear food, water, and compartment guidance for each medicine.',
    section: 'My Daily Care',
    icon: BookOpenCheck,
  },
  {
    id: 'patient-history',
    label: 'Dose History',
    path: '/patient/history',
    description: 'Simple timeline of your taken and missed doses.',
    section: 'My Daily Care',
    icon: History,
  },
]

export function getNavItemsForRole(role: PortalRole): NavItemConfig[] {
  return role === 'caregiver' ? CAREGIVER_NAV_ITEMS : PATIENT_NAV_ITEMS
}

export function getActiveNavItem(
  role: PortalRole,
  pathname: string,
): NavItemConfig {
  const items = getNavItemsForRole(role)
  const normalized =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname

  const exactMatch = items.find((item) => item.path === normalized)
  if (exactMatch) {
    return exactMatch
  }

  const prefixMatch = items.find(
    (item) => !item.end && normalized.startsWith(`${item.path}/`),
  )
  return prefixMatch ?? items[0]
}
