import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '../../utils/cn'

export interface PageContainerProps {
  title: string
  description?: string
  eyebrow?: string
  breadcrumbs?: string[]
  actions?: ReactNode
  children: ReactNode
  className?: string
  maxWidth?: 'standard' | 'narrow'
}

export function PageContainer({
  title,
  description,
  eyebrow,
  breadcrumbs,
  actions,
  children,
  className,
  maxWidth = 'standard',
}: PageContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8',
        maxWidth === 'narrow' ? 'max-w-5xl' : 'max-w-7xl',
        className,
      )}
    >
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-navy-500"
            >
              {breadcrumbs.map((crumb, index) => (
                <span key={crumb} className="inline-flex items-center gap-1.5">
                  {index > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span
                    className={
                      index === breadcrumbs.length - 1
                        ? 'text-emerald-700'
                        : undefined
                    }
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
          )}
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {eyebrow}
            </p>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="max-w-2xl text-sm leading-relaxed text-navy-600 sm:text-base">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
      </div>

      {children}
    </div>
  )
}
