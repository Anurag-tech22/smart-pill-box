import type { MedicineAdherenceBreakdown } from '../../types/adherence'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { Card, CardHeader } from '../ui/Card'

export interface ReportDetailTableProps {
  rows: MedicineAdherenceBreakdown[]
  totalCount: number
}

function getBarColor(percent: number): string {
  if (percent >= 90) return 'bg-emerald-600'
  if (percent >= 80) return 'bg-amber-500'
  return 'bg-rose-500'
}

export function ReportDetailTable({
  rows,
  totalCount,
}: ReportDetailTableProps) {
  const totals = rows.reduce(
    (acc, row) => {
      acc.scheduled += row.eligibleScheduled
      acc.taken += row.takenCount
      acc.missed += row.missedCount
      return acc
    },
    { scheduled: 0, taken: 0, missed: 0 },
  )

  const overallPercent =
    totals.scheduled > 0
      ? Math.round((totals.taken / totals.scheduled) * 100)
      : 0

  return (
    <Card padding="md" className="flex flex-col">
      <CardHeader
        title="Detailed Adherence Report"
        description={`Showing ${rows.length} of ${totalCount} patient-medicine rows in the selected range`}
        action={<Badge tone="neutral">Eligible Doses Only</Badge>}
      />

      {rows.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
          <p className="text-sm font-semibold text-navy-900">
            No report rows match the current filter
          </p>
          <p className="mt-1 text-xs text-navy-500">
            Adjust the date range, patient selector, or search query.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile single-column cards */}
          <ul className="mt-4 space-y-3 md:hidden print:hidden">
            {rows.map((row) => (
              <li
                key={`${row.patientId}-${row.medicineId}`}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {row.patientName}
                    </p>
                    <p className="text-xs font-medium text-navy-600">
                      {row.medicineName} {row.strength} · {row.category}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-navy-900 tabular-nums">
                    {row.adherencePercent}%
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-2.5 text-xs tabular-nums">
                  <div>
                    <p className="text-navy-500">Scheduled</p>
                    <p className="font-semibold text-navy-900">
                      {row.eligibleScheduled}
                    </p>
                  </div>
                  <div>
                    <p className="text-navy-500">Taken</p>
                    <p className="font-semibold text-emerald-700">
                      {row.takenCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-navy-500">Missed</p>
                    <p className="font-semibold text-rose-600">
                      {row.missedCount}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Tablet / Desktop / Print Table */}
          <div className="mt-4 hidden overflow-x-auto md:block print:block">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-navy-500">
                  <th scope="col" className="py-3 pr-4">
                    Patient
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Medicine
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Scheduled Doses
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Taken Doses
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Missed Doses
                  </th>
                  <th scope="col" className="py-3 pl-4">
                    Adherence Percentage
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rows.map((row) => (
                  <tr
                    key={`${row.patientId}-${row.medicineId}`}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="py-3 pr-4 font-semibold text-navy-900">
                      {row.patientName}
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-navy-900">
                        {row.medicineName}{' '}
                        <span className="text-navy-500">{row.strength}</span>
                      </p>
                      <p className="text-xs text-navy-500">{row.category}</p>
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-navy-800 tabular-nums">
                      {row.eligibleScheduled}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-emerald-700 tabular-nums">
                      {row.takenCount}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-rose-600 tabular-nums">
                      {row.missedCount}
                    </td>
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 print:hidden">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              getBarColor(row.adherencePercent),
                            )}
                            style={{ width: `${row.adherencePercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-navy-900 tabular-nums">
                          {row.adherencePercent}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50/80 text-xs font-bold text-navy-900 tabular-nums">
                  <td className="py-3 pr-4">Displayed Summary ({rows.length} rows)</td>
                  <td className="px-3 py-3 text-navy-500">All shown medicines</td>
                  <td className="px-3 py-3 text-right">{totals.scheduled}</td>
                  <td className="px-3 py-3 text-right text-emerald-700">
                    {totals.taken}
                  </td>
                  <td className="px-3 py-3 text-right text-rose-600">
                    {totals.missed}
                  </td>
                  <td className="py-3 pl-4">{overallPercent}%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </Card>
  )
}
