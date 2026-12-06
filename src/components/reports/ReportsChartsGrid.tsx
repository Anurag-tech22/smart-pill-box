import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type {
  MedicineAdherenceBreakdown,
  PatientAdherenceSummary,
  TrendPoint,
} from '../../types/adherence'
import { Badge } from '../ui/Badge'
import { Card, CardHeader } from '../ui/Card'

export interface MissedWindowDatum {
  window: 'Morning' | 'Afternoon' | 'Evening'
  missedCount: number
  eligibleCount: number
  missRatePercent: number
}

export interface ReportsChartsGridProps {
  timeSeries: TrendPoint[]
  medicineRows: MedicineAdherenceBreakdown[]
  patientRows: PatientAdherenceSummary[]
  missedByWindow: MissedWindowDatum[]
}

interface TimeTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: TrendPoint }>
}

function TimeTooltip({ active, payload }: TimeTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null
  const pt = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-(--shadow-popover)">
      <p className="font-semibold text-navy-900">{pt.fullLabel}</p>
      <p className="mt-1 font-bold text-emerald-700 tabular-nums">
        {pt.adherencePercent}% adherence
      </p>
      <p className="mt-0.5 text-navy-500 tabular-nums">
        {pt.takenCount} taken / {pt.eligibleCount} eligible
      </p>
    </div>
  )
}

interface MedicineBarDatum {
  label: string
  fullTitle: string
  patientName: string
  adherencePercent: number
  takenCount: number
  eligibleScheduled: number
}

interface MedicineTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: MedicineBarDatum }>
}

function MedicineTooltip({ active, payload }: MedicineTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-(--shadow-popover)">
      <p className="font-semibold text-navy-900">{item.fullTitle}</p>
      <p className="text-navy-500">{item.patientName}</p>
      <p className="mt-1 font-bold text-emerald-700 tabular-nums">
        {item.adherencePercent}% ({item.takenCount}/{item.eligibleScheduled})
      </p>
    </div>
  )
}

interface MissedWindowTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: MissedWindowDatum }>
}

function MissedWindowTooltip({ active, payload }: MissedWindowTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-(--shadow-popover)">
      <p className="font-semibold text-navy-900">{item.window} Window</p>
      <p className="mt-1 font-bold text-rose-600 tabular-nums">
        {item.missedCount} missed doses
      </p>
      <p className="mt-0.5 text-navy-500 tabular-nums">
        {item.missRatePercent}% miss rate across {item.eligibleCount} eligible
      </p>
    </div>
  )
}

interface PatientTooltipProps {
  active?: boolean
  payload?: Array<{
    payload?: {
      shortName: string
      fullName: string
      adherencePercent: number
      missedCount: number
    }
  }>
}

function PatientTooltip({ active, payload }: PatientTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-(--shadow-popover)">
      <p className="font-semibold text-navy-900">{item.fullName}</p>
      <p className="mt-1 font-bold text-emerald-700 tabular-nums">
        {item.adherencePercent}% adherence
      </p>
      <p className="mt-0.5 text-rose-600 tabular-nums">
        {item.missedCount} missed doses
      </p>
    </div>
  )
}

function getBarColor(percent: number): string {
  if (percent >= 90) return '#059669'
  if (percent >= 80) return '#d97706'
  return '#e11d48'
}

export function ReportsChartsGrid({
  timeSeries,
  medicineRows,
  patientRows,
  missedByWindow,
}: ReportsChartsGridProps) {
  const medicineData: MedicineBarDatum[] = [...medicineRows]
    .sort((a, b) => a.adherencePercent - b.adherencePercent)
    .slice(0, 8)
    .map((row) => ({
      label:
        row.medicineName.length > 11
          ? `${row.medicineName.slice(0, 10)}…`
          : row.medicineName,
      fullTitle: `${row.medicineName} ${row.strength}`,
      patientName: row.patientName,
      adherencePercent: row.adherencePercent,
      takenCount: row.takenCount,
      eligibleScheduled: row.eligibleScheduled,
    }))

  const patientData = [...patientRows]
    .sort((a, b) => a.adherencePercent - b.adherencePercent)
    .map((row) => ({
      shortName: row.patientName.split(' ')[0],
      fullName: row.patientName,
      adherencePercent: row.adherencePercent,
      missedCount: row.missedCount,
    }))

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 1. Adherence Over Time */}
      <Card padding="md" className="flex flex-col break-inside-avoid">
        <CardHeader
          title="Adherence Over Time"
          description="Selected date range completion rate (future doses excluded)"
          action={<Badge tone="emerald">Trend</Badge>}
        />
        <div className="mt-4 h-60 w-full min-w-0">
          {timeSeries.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-navy-500">
              No eligible dose data in selected date range.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timeSeries}
                margin={{ top: 14, right: 10, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="reportAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#4d607d', fontSize: 11, fontWeight: 500 }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fill: '#6b7d99', fontSize: 11 }}
                />
                <ReferenceLine
                  y={90}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Tooltip content={<TimeTooltip />} />
                <Area
                  type="monotone"
                  dataKey="adherencePercent"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="url(#reportAreaFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* 2. Medicine-Wise Adherence */}
      <Card padding="md" className="flex flex-col break-inside-avoid">
        <CardHeader
          title="Medicine-Wise Adherence"
          description="Lowest-adherence prescriptions in the active filter scope"
          action={<Badge tone="navy">Prescriptions</Badge>}
        />
        <div className="mt-4 h-60 w-full min-w-0">
          {medicineData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-navy-500">
              No medicine records match the active filter.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={medicineData}
                margin={{ top: 14, right: 10, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#4d607d', fontSize: 11, fontWeight: 500 }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fill: '#6b7d99', fontSize: 11 }}
                />
                <ReferenceLine
                  y={90}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Tooltip
                  cursor={{ fill: '#f1f5f9', radius: 6 }}
                  content={<MedicineTooltip />}
                />
                <Bar
                  dataKey="adherencePercent"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                >
                  {medicineData.map((entry) => (
                    <Cell
                      key={`${entry.fullTitle}-${entry.patientName}`}
                      fill={getBarColor(entry.adherencePercent)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* 3. Patient Comparison */}
      <Card padding="md" className="flex flex-col break-inside-avoid">
        <CardHeader
          title="Patient Comparison"
          description="Adherence comparison across filtered patients"
        />
        <div className="mt-4 h-60 w-full min-w-0">
          {patientData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-navy-500">
              No patient records in selected range.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={patientData}
                margin={{ top: 14, right: 10, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="shortName"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#4d607d', fontSize: 11, fontWeight: 500 }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fill: '#6b7d99', fontSize: 11 }}
                />
                <ReferenceLine
                  y={90}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Tooltip
                  cursor={{ fill: '#f1f5f9', radius: 6 }}
                  content={<PatientTooltip />}
                />
                <Bar
                  dataKey="adherencePercent"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                >
                  {patientData.map((entry) => (
                    <Cell
                      key={entry.fullName}
                      fill={getBarColor(entry.adherencePercent)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* 4. Missed-Dose Analysis */}
      <Card padding="md" className="flex flex-col break-inside-avoid">
        <CardHeader
          title="Missed-Dose Analysis"
          description="Missed dose windows grouped by time of day"
          action={<Badge tone="rose">By Time Window</Badge>}
        />
        <div className="mt-4 h-60 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={missedByWindow}
              margin={{ top: 14, right: 10, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="window"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#4d607d', fontSize: 12, fontWeight: 500 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7d99', fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: '#fff1f2', radius: 6 }}
                content={<MissedWindowTooltip />}
              />
              <Bar
                dataKey="missedCount"
                fill="#e11d48"
                radius={[8, 8, 0, 0]}
                maxBarSize={56}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
