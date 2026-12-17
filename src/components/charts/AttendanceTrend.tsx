import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useTheme } from '../../store/ThemeContext'

export interface TrendPoint {
  label: string
  date: string
  rate: number
}

function TrendTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ value?: number | string }>
  label?: string | number
}) {
  if (!active || !payload || payload.length === 0) return null
  const value = Number(payload[0]?.value ?? 0)
  return (
    <div className="rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-pop">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-3">{label}</p>
      <p className="mt-0.5 font-display text-xl font-semibold leading-none text-ink">
        {value.toFixed(1)}%
        <span className="ml-1.5 font-sans text-[11px] font-bold text-ink-3">present</span>
      </p>
    </div>
  )
}

export function AttendanceTrend({ data }: { data: TrendPoint[] }) {
  const { theme } = useTheme()
  const grid = theme === 'light' ? '#E8DFD0' : '#2A4338'
  const tick = theme === 'light' ? '#8A938D' : '#84968C'

  return (
    <div className="h-[266px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="attendance-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B9A72" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#3B9A72" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={grid} strokeDasharray="4 8" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: tick, fontSize: 12, fontWeight: 700 }}
            dy={8}
          />
          <YAxis
            domain={[80, 100]}
            ticks={[80, 85, 90, 95, 100]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: tick, fontSize: 11, fontWeight: 600 }}
            tickFormatter={(v: number) => `${v}%`}
            width={44}
          />
          <Tooltip
            content={<TrendTooltip />}
            cursor={{ stroke: grid, strokeWidth: 1.5, strokeDasharray: '4 4' }}
          />
          <Area
            type="monotone"
            dataKey="rate"
            stroke="#3B9A72"
            strokeWidth={3}
            fill="url(#attendance-fill)"
            dot={false}
            activeDot={{
              r: 5,
              fill: '#3B9A72',
              stroke: theme === 'light' ? '#FFFDF8' : '#182A23',
              strokeWidth: 3,
            }}
            animationDuration={950}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
