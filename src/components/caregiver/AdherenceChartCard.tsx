import { TrendingUp } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { WeeklyAdherencePoint } from '../../types/caregiver'
import { Badge } from '../ui/Badge'
import { Card, CardHeader } from '../ui/Card'

export interface AdherenceChartCardProps {
  overallAdherence: number
  adherenceTrend: string
  weeklyData: WeeklyAdherencePoint[]
}

interface CustomTooltipPayloadItem {
  payload?: WeeklyAdherencePoint
}

interface CustomTooltipProps {
  active?: boolean
  payload?: CustomTooltipPayloadItem[]
}

function AdherenceTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null
  }

  const point = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-(--shadow-popover)">
      <p className="font-semibold text-navy-900">{point.fullDay}</p>
      <p className="mt-1 font-bold text-emerald-700 tabular-nums">
        {point.adherence}% adherence
      </p>
      <p className="mt-0.5 text-navy-500 tabular-nums">
        {point.taken} of {point.scheduled} doses taken
      </p>
    </div>
  )
}

export function AdherenceChartCard({
  overallAdherence,
  adherenceTrend,
  weeklyData,
}: AdherenceChartCardProps) {
  return (
    <Card padding="md" className="flex flex-col justify-between">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <CardHeader
          title="Medication Adherence"
          description="7-day completion rate across active smart pill box regimens"
        />

        <div className="flex items-center gap-3 sm:text-right">
          <div>
            <div className="flex items-baseline gap-2 sm:justify-end">
              <span className="text-3xl font-bold tracking-tight text-navy-900 tabular-nums">
                {overallAdherence}%
              </span>
              <Badge tone="emerald" dot>
                On Target
              </Badge>
            </div>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              {adherenceTrend}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weeklyData}
            margin={{ top: 22, right: 8, left: -16, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#4d607d', fontSize: 12, fontWeight: 500 }}
              dy={6}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: number) => `${value}%`}
              tick={{ fill: '#6b7d99', fontSize: 11 }}
            />
            <ReferenceLine
              y={90}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9', radius: 8 }}
              content={<AdherenceTooltip />}
            />
            <Bar dataKey="adherence" radius={[8, 8, 0, 0]} maxBarSize={42}>
              {weeklyData.map((entry) => (
                <Cell
                  key={entry.day}
                  fill={entry.adherence >= 90 ? '#059669' : '#34d399'}
                />
              ))}
              <LabelList
                dataKey="adherence"
                position="top"
                formatter={(value) =>
                  typeof value === 'number' || typeof value === 'string'
                    ? `${value}%`
                    : ''
                }
                style={{ fill: '#0f1e36', fontSize: 11, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-navy-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-xs bg-emerald-600"
            />
            90%+ target met
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-xs bg-emerald-400"
            />
            Below 90% target
          </span>
        </div>
        <span className="font-medium text-navy-600">
          Dashed line: 90% clinical benchmark
        </span>
      </div>
    </Card>
  )
}
