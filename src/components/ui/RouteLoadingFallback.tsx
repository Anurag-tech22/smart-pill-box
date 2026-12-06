import { Loader2 } from 'lucide-react'

export function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[55vh] flex-col items-center justify-center gap-3 px-4 py-16 text-center"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-semibold text-navy-900">
          Loading workspace view...
        </p>
        <p className="mt-0.5 text-xs text-navy-500">
          Preparing demonstration data and layout
        </p>
      </div>
    </div>
  )
}
