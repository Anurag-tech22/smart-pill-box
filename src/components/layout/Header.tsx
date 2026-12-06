import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeftRight,
  Bell,
  CheckCheck,
  Menu,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PORTAL_CONFIGS } from '../../config/navigation'
import type { NavItemConfig, PortalRole } from '../../types/navigation'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'

export interface HeaderProps {
  role: PortalRole
  activeItem: NavItemConfig
  onOpenSidebar: () => void
}

interface PreviewNotice {
  id: string
  title: string
  detail: string
  time: string
  unread: boolean
}

const INITIAL_NOTICES: Record<PortalRole, PreviewNotice[]> = {
  caregiver: [
    {
      id: 'cg-1',
      title: 'Overdue Morning Dose',
      detail: 'Arthur Jenkins — Lisinopril 10mg window elapsed 45m ago.',
      time: '08:45 AM',
      unread: true,
    },
    {
      id: 'cg-2',
      title: 'Pill Box Battery Critically Low',
      detail: 'Device #SPB-07 reported 14% remaining battery.',
      time: '09:20 AM',
      unread: true,
    },
  ],
  patient: [
    {
      id: 'pt-1',
      title: 'Evening Reminder Coming Up',
      detail: 'Metformin 500mg scheduled for 7:00 PM with dinner.',
      time: '07:00 PM',
      unread: true,
    },
  ],
}

export function Header({ role, activeItem, onOpenSidebar }: HeaderProps) {
  const navigate = useNavigate()
  const portal = PORTAL_CONFIGS[role]
  const oppositeRole: PortalRole = role === 'caregiver' ? 'patient' : 'caregiver'
  const oppositePortal = PORTAL_CONFIGS[oppositeRole]

  const [noticesOpen, setNoticesOpen] = useState(false)
  const [readIds, setReadIds] = useState<string[]>([])
  const noticeMenuRef = useRef<HTMLDivElement>(null)

  const currentNotices = INITIAL_NOTICES[role].map((notice) => ({
    ...notice,
    unread: notice.unread && !readIds.includes(notice.id),
  }))
  const unreadCount = currentNotices.filter((n) => n.unread).length

  useEffect(() => {
    if (!noticesOpen) return

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        noticeMenuRef.current &&
        !noticeMenuRef.current.contains(event.target as Node)
      ) {
        setNoticesOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNoticesOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [noticesOpen])

  const handleMarkAllRead = () => {
    setReadIds((prev) => [
      ...new Set([...prev, ...INITIAL_NOTICES[role].map((n) => n.id)]),
    ])
  }

  return (
    <header className="print:hidden sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="focus-ring inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-700 hover:bg-slate-50 hover:text-navy-900 lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-center gap-2.5">
          <Badge
            tone={role === 'caregiver' ? 'navy' : 'emerald'}
            dot
            className="hidden sm:inline-flex shrink-0"
          >
            {portal.badgeLabel}
          </Badge>
          <span
            aria-hidden="true"
            className="hidden text-slate-300 sm:inline"
          >
            /
          </span>
          <p className="truncate text-sm font-semibold text-navy-900 sm:text-base">
            {activeItem.label}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Badge tone="emerald" dot className="hidden md:inline-flex">
          Demonstration Data
        </Badge>

        {/* Quick portal switch */}
        <button
          type="button"
          onClick={() => navigate(oppositePortal.basePath)}
          className="focus-ring inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-800 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
        >
          {oppositeRole === 'patient' ? (
            <UserRound className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            Switch to {oppositePortal.shortLabel}
          </span>
          <span className="sm:hidden">{oppositePortal.shortLabel}</span>
          <ArrowLeftRight className="h-3 w-3 text-navy-400" aria-hidden="true" />
        </button>

        {/* Notifications preview popover */}
        <div className="relative" ref={noticeMenuRef}>
          <button
            type="button"
            onClick={() => setNoticesOpen((open) => !open)}
            aria-expanded={noticesOpen}
            aria-label="View sample alerts and reminders"
            className={cn(
              'focus-ring relative inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer',
              noticesOpen
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-navy-700 hover:bg-slate-50 hover:text-navy-900',
            )}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"
              />
            )}
          </button>

          {noticesOpen && (
            <div
              role="dialog"
              aria-label="Notification preview"
              className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-4 shadow-(--shadow-popover)"
            >
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <p className="text-sm font-semibold text-navy-900">
                    Reminders & Alerts
                  </p>
                  <p className="text-xs text-navy-500">
                    Mock notification preview
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="focus-ring inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
              </div>

              <ul className="space-y-2.5">
                {currentNotices.map((notice) => (
                  <li key={notice.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setNoticesOpen(false)
                        navigate(
                          role === 'caregiver'
                            ? '/caregiver/alerts'
                            : '/patient/today',
                        )
                      }}
                      className={cn(
                        'focus-ring w-full rounded-xl border p-3 text-left transition-colors hover:border-emerald-300 cursor-pointer',
                        notice.unread
                          ? 'border-emerald-200/80 bg-emerald-50/40'
                          : 'border-slate-100 bg-slate-50/70',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-navy-900">
                          {notice.title}
                        </p>
                        <span className="shrink-0 text-[11px] font-medium text-navy-500 tabular-nums">
                          {notice.time}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-navy-600">
                        {notice.detail}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
