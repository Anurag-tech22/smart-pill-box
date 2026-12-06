import {
  HeartHandshake,
  Pill,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { getNavItemsForRole, PORTAL_CONFIGS } from '../../config/navigation'
import type { NavItemConfig, PortalRole } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'

export interface SidebarProps {
  role: PortalRole
  isOpen: boolean
  onClose: () => void
}

function groupBySection(items: NavItemConfig[]): Array<{
  section: string
  items: NavItemConfig[]
}> {
  const groups = new Map<string, NavItemConfig[]>()
  for (const item of items) {
    const existing = groups.get(item.section)
    if (existing) {
      existing.push(item)
    } else {
      groups.set(item.section, [item])
    }
  }
  return Array.from(groups.entries()).map(([section, sectionItems]) => ({
    section,
    items: sectionItems,
  }))
}

export function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate()
  const portal = PORTAL_CONFIGS[role]
  const navItems = getNavItemsForRole(role)
  const groupedSections = groupBySection(navItems)

  const handlePortalSwitch = (targetRole: PortalRole) => {
    if (targetRole !== role) {
      navigate(PORTAL_CONFIGS[targetRole].basePath)
    }
    onClose()
  }

  return (
    <>
      {/* Mobile and tablet backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-navy-950/40 backdrop-blur-[2px] transition-opacity lg:hidden"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={cn(
          'print:hidden fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:static lg:z-auto lg:translate-x-0',
          isOpen ? 'translate-x-0 shadow-xl lg:shadow-none' : '-translate-x-full',
        )}
      >
        {/* Brand header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <NavLink
            to={portal.basePath}
            onClick={onClose}
            className="focus-ring flex items-center gap-3 rounded-xl py-1"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <Pill className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-navy-900">
                MedBox Care
              </span>
              <span className="block text-[11px] font-medium text-navy-500">
                Smart Pill Box Platform
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-xl text-navy-600 hover:bg-slate-100 hover:text-navy-900 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Experience switcher */}
        <div className="border-b border-slate-100 px-4 py-3.5">
          <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
            Experience View
          </p>
          <div
            role="group"
            aria-label="Switch dashboard experience"
            className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => handlePortalSwitch('caregiver')}
              aria-pressed={role === 'caregiver'}
              className={cn(
                'focus-ring flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer',
                role === 'caregiver'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-navy-600 hover:text-navy-900',
              )}
            >
              <ShieldCheck
                className={cn(
                  'h-3.5 w-3.5',
                  role === 'caregiver' ? 'text-emerald-600' : 'text-navy-500',
                )}
                aria-hidden="true"
              />
              Caregiver
            </button>

            <button
              type="button"
              onClick={() => handlePortalSwitch('patient')}
              aria-pressed={role === 'patient'}
              className={cn(
                'focus-ring flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer',
                role === 'patient'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-navy-600 hover:text-navy-900',
              )}
            >
              <UserRound
                className={cn(
                  'h-3.5 w-3.5',
                  role === 'patient' ? 'text-emerald-600' : 'text-navy-500',
                )}
                aria-hidden="true"
              />
              Patient
            </button>
          </div>
        </div>

        {/* Navigation sections */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3.5 py-5">
          {groupedSections.map((group) => (
            <div key={group.section} className="space-y-1.5">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
                {group.section}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.id}>
                      <NavLink
                        to={item.path}
                        end={item.end}
                        onClick={onClose}
                        className={({ isActive }) =>
                          cn(
                            'focus-ring group relative flex items-center justify-between rounded-xl px-3 font-medium transition-colors duration-150',
                            role === 'patient' ? 'py-3 text-[15px]' : 'py-2.5 text-sm',
                            isActive
                              ? 'bg-emerald-50 text-emerald-800 font-semibold'
                              : 'text-navy-700 hover:bg-slate-50 hover:text-navy-900',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-600"
                              />
                            )}
                            <span className="flex min-w-0 items-center gap-3">
                              <Icon
                                aria-hidden="true"
                                className={cn(
                                  'h-[18px] w-[18px] shrink-0 transition-colors',
                                  isActive
                                    ? 'text-emerald-600'
                                    : 'text-navy-500 group-hover:text-navy-800',
                                )}
                              />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.badge !== undefined && (
                              <Badge
                                tone={item.badgeTone ?? 'neutral'}
                                className="ml-2 shrink-0"
                              >
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom persona card */}
        <div className="shrink-0 border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white">
              {portal.personaInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-navy-900">
                {portal.personaName}
              </p>
              <p className="truncate text-xs text-navy-500">
                {portal.personaMeta}
              </p>
            </div>
            <HeartHandshake
              className="h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
          </div>
        </div>
      </aside>
    </>
  )
}
