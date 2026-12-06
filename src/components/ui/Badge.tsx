import type { ReactNode } from 'react'
import type { BadgeTone } from '../../types/navigation'
import { cn } from '../../utils/cn'

export interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  dot?: boolean
  className?: string
}

const TONE_STYLES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-navy-700 border-slate-200',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  navy: 'bg-navy-900 text-white border-navy-900',
}

const DOT_STYLES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-400',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  navy: 'bg-emerald-400',
}

export function Badge({
  children,
  tone = 'neutral',
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight tabular-nums',
        TONE_STYLES[tone],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn('h-1.5 w-1.5 rounded-full', DOT_STYLES[tone])}
        />
      )}
      {children}
    </span>
  )
}
