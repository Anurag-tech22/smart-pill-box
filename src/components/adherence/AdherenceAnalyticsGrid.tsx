import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type {
  AdherenceSummaryMetrics,
  PatientAdherenceSummary,
  TrendPoint,
} from '../../types/adherence'
import { Badge } from '../ui/Badge'
import { Card, CardHeader } from '../ui/Card'

export interface AdherenceAnalyticsGridProps {
  summary: AdherenceSummaryMetrics
  dailyTrend: TrendPoint[]
  weeklyTrend: TrendPoint[]
  patientSummaries: PatientAdherenceSummary[]
  onSelectPatientId?: (patientId: string) => void
}

interface TrendTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: TrendPoint }>
}

function TrendChartTooltip({ active, payload }: TrendTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null
  const pt = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-(--shadow-popover)">
      <p className="font-semibold text-navy-900">{pt.fullLabel}</p>
      <p className="mt-1 font-bold text-emerald-700 tabular-nums">
        {pt.adherencePercent}% adherence
      </p>
      <p className="mt-0.5 text-navy-600 tabular-nums">
        {pt.takenCount} taken / {pt.eligibleCount} eligible ({pt.missedCount} missed)
      </p>
    </div>
  )
}

interface DistributionDatum {
  name: string
  value: number
  color: string
  note: string
}

interface DistributionTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: DistributionDatum }>
}

function DistributionTooltip({ active, payload }: DistributionTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-(--shadow-popover)">
      <p className="font-semibold text-navy-900">{item.name}</p>
      <p className="mt-1 font-bold text-navy-900 tabular-nums">
        {item.value.toLocaleString()} doses
      </p>
      <p className="mt-0.5 text-navy-500">{item.note}</p>
    </div>
  )
}

interface PatientBarDatum {
  patientId: string
  shortName: string
  fullName: string
  adherencePercent: number
  takenCount: number
  eligibleScheduled: number
}

interface PatientTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: PatientBarDatum }>
}

function PatientBarTooltip({ active, payload }: PatientTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-(--shadow-popover)">
      <p className="font-semibold text-navy-900">{p.fullName}</p>
      <p className="mt-1 font-bold text-emerald-700 tabular-nums">
        {p.adherencePercent}% adherence
      </p>
      <p className="mt-0.5 text-navy-500 tabular-nums">
        {p.takenCount} taken / {p.eligibleScheduled} eligible
      </p>
    </div>
  )
}

function getPatientBarColor(percent: number): string {
  if (percent >= 90) return '#059669'
  if (percent >= 80) return '#d97706'
  return '#e11d48'
}

export function AdherenceAnalyticsGrid({
  summary,
  dailyTrend,
  weeklyTrend,
  patientSummaries,
  onSelectPatientId,
}: AdherenceAnalyticsGridProps) {
  const distributionData: DistributionDatum[] = [
    {
      name: 'Taken',
      value: summary.takenCount,
      color: '#059669',
      note: 'Recorded compartment / caregiver events',
    },
    {
      name: 'Missed',
      value: summary.missedCount,
      color: '#e11d48',
      note: 'Elapsed scheduled windows with no dose event',
    },
    {
      name: 'Upcoming (Excluded)',
      value: summary.excludedFuture,
      color: '#0284c7',
      note: 'Future scheduled doses excluded from adherence rate',
    },
  ]

  const patientChartData: PatientBarDatum[] = [...patientSummaries]
    .sort((a, b) => a.adherencePercent - b.adherencePercent)
    .map((p) => ({
      patientId: p.patientId,
      shortName: p.patientName.split(' ')[0],
      fullName: p.patientName,
      adherencePercent: p.adherencePercent,
      takenCount: p.takenCount,
      eligibleScheduled: p.eligibleScheduled,
    }))

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 1. Daily Adherence Trend (Last 7 Days) */}
      <Card padding="md" className="flex flex-col">
        <CardHeader
          title="Daily Adherence Trend (Last 7 Days)"
          description="Taken dose events divided by eligible daily scheduled doses"
          action={<Badge tone="emerald">7-Day View</Badge>}
        />
        <div className="mt-4 h-60 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={dailyTrend}
              margin={{ top: 14, right: 10, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="dailyAdherenceFill" x1="0" y1="0" x2="0" y2="1">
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
                tick={{ fill: '#4d607d', fontSize: 12, fontWeight: 500 }}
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
              <Tooltip content={<TrendChartTooltip />} />
              <Area
                type="monotone"
                dataKey="adherencePercent"
                stroke="#059669"
                strokeWidth={2.5}
                fill="url(#dailyAdherenceFill)"
                activeDot={{ r: 5, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* 2. Weekly Adherence Trend (Last 8 Weeks) */}
      <Card padding="md" className="flex flex-col">
        <CardHeader
          title="Weekly Adherence Trend (Last 8 Weeks)"
          description="Rolling 8-week adherence trajectory across all patients"
          action={<Badge tone="navy">8-Week Trend</Badge>}
        />
        <div className="mt-4 h-60 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={weeklyTrend}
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
                tick={{ fill: '#4d607d', fontSize: 12, fontWeight: 500 }}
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
              <Tooltip content={<TrendChartTooltip />} />
              <Line
                type="monotone"
                dataKey="adherencePercent"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#047857' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* 3. Taken vs Missed vs Upcoming Distribution */}
      <Card padding="md" className="flex flex-col">
        <CardHeader
          title="Dose Event Distribution"
          description="Taken vs missed eligible doses alongside excluded upcoming windows"
        />

        <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
          <div className="relative h-56 w-full min-w-0 sm:col-span-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                  stroke="none"
                >
                  {distributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<DistributionTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-navy-900 tabular-nums">
                {summary.adherencePercent}%
              </span>
              <span className="text-[11px] font-medium text-navy-500">
                Eligible Rate
              </span>
            </div>
          </div>

          <ul className="space-y-2.5 sm:col-span-2">
            {distributionData.map((item) => (
              <li
                key={item.name}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-navy-900">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-bold text-navy-900 tabular-nums">
                    {item.value.toLocaleString()}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-navy-500">{item.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      {/* 4. Patient-Wise Adherence Comparison */}
      <Card padding="md" className="flex flex-col">
        <CardHeader
          title="Patient-Wise Adherence Comparison"
          description="Ordered lowest to highest to surface patients needing attention"
          action={<Badge tone="neutral">12 Patients</Badge>}
        />
        <div className="mt-4 h-60 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={patientChartData}
              margin={{ top: 14, right: 8, left: -16, bottom: 0 }}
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
                content={<PatientBarTooltip />}
              />
              <Bar
                dataKey="adherencePercent"
                radius={[6, 6, 0, 0]}
                maxBarSize={30}
                onClick={(barData) => {
                  const payload = barData?.payload as PatientBarDatum | undefined
                  if (payload?.patientId && onSelectPatientId) {
                    onSelectPatientId(payload.patientId)
                  }
                }}
                className={onSelectPatientId ? 'cursor-pointer' : undefined}
              >
                {patientChartData.map((entry) => (
                  <Cell
                    key={entry.patientId}
                    fill={getPatientBarColor(entry.adherencePercent)}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
