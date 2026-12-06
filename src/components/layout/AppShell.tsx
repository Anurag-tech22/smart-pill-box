import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { getActiveNavItem } from '../../config/navigation'
import type { PortalRole } from '../../types/navigation'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

export interface AppShellProps {
  role: PortalRole
}

export function AppShell({ role }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { pathname } = useLocation()
  const activeItem = getActiveNavItem(role, pathname)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  useEffect(() => {
    if (!sidebarOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [sidebarOpen])

  return (
    <div className="flex min-h-dvh bg-surface-canvas text-navy-900">
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          role={role}
          activeItem={activeItem}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
