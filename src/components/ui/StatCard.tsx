import type { LucideIcon } from 'lucide-react'
import type { StatTone } from '../../types/caregiver'
import { cn } from '../../utils/cn'
import { Card } from './Card'

export interface StatCardProps {
  label: string
  value: string | number
  supportingText: string
  trendLabel?: string
  icon: LucideIcon
  tone?: StatTone
  className?: string
}

const ICON_TONE_STYLES: Record<StatTone, string> = {
  navy: 'bg-slate-100 text-navy-800 border-slate-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
}

const TREND_TONE_STYLES: Record<StatTone, string> = {
  navy: 'text-navy-600',
  emerald: 'text-emerald-700',
  amber: 'text-amber-700',
  rose: 'text-rose-700',
}

export function StatCard({
  label,
  value,
  supportingText,
  trendLabel,
  icon: Icon,
  tone = 'navy',
  className,
}: StatCardProps) {
  return (
    <Card interactive padding="md" className={cn('flex flex-col justify-between', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
            {label}
          </p>
          <p className="text-3xl font-bold tracking-tight text-navy-900 tabular-nums">
            {value}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
            ICON_TONE_STYLES[tone],
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
        <span className="text-navy-600">{supportingText}</span>
        {trendLabel && (
          <span className={cn('font-semibold tabular-nums', TREND_TONE_STYLES[tone])}>
            {trendLabel}
          </span>
        )}
      </div>
    </Card>
  )
}
