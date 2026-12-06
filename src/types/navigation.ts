import type { LucideIcon } from 'lucide-react'

export type PortalRole = 'caregiver' | 'patient'

export type BadgeTone = 'neutral' | 'emerald' | 'amber' | 'rose' | 'navy'

export interface NavItemConfig {
  id: string
  label: string
  path: string
  description: string
  section: string
  icon: LucideIcon
  badge?: string
  badgeTone?: BadgeTone
  end?: boolean
}

export interface PortalConfig {
  role: PortalRole
  label: string
  shortLabel: string
  subtitle: string
  basePath: string
  badgeLabel: string
  personaName: string
  personaInitials: string
  personaMeta: string
}
