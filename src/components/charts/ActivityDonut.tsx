import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ACTIVITY_META } from '../../data/meta'
import type { ActivityType } from '../../data/types'

export interface ActivitySlice {
  activity: ActivityType
  count: number
}

const LEGEND_LABELS: Record<ActivityType, string> = {
  meal: 'Meals',
  nap: 'Naps',
  diaper: 'Diapers',
  bath: 'Baths',
  temperature: 'Temp',
  health: 'Health',
  activity: 'Learning',
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ name?: string; value?: number | string; payload?: { color?: string } }>
}) {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0]
  return (
    <div className="rounded-2xl border border-line bg-surface px-3.5 py-2 shadow-pop">
      <p className="flex items-center gap-2 text-xs font-bold text-ink">
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: item.payload?.color ?? '#3B9A72' }}
        />
        {item.name}
      </p>
      <p className="mt-0.5 font-display text-lg font-semibold leading-none text-ink">
        {item.value} <span className="font-sans text-[11px] font-bold text-ink-3">logs</span>
      </p>
    </div>
  )
}

export function ActivityDonut({
  data,
  total,
  centerLabel,
}: {
  data: ActivitySlice[]
  total: number
  centerLabel: string
}) {
  const chartData = data.map((d) => ({
    name: ACTIVITY_META[d.activity].shortLabel,
    value: d.count,
    color: ACTIVITY_META[d.activity].color,
  }))

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-[196px] w-[196px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius={64}
              outerRadius={90}
              paddingAngle={3}
              cornerRadius={8}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              animationDuration={950}
              animationEasing="ease-out"
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[2.1rem] font-semibold leading-none tracking-tight text-ink">
            {total}
          </span>
          <span className="mt-1 text-[11px] font-bold text-ink-3">{centerLabel}</span>
        </div>
      </div>
      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-2.5">
        {data.slice(0, 6).map((d) => {
          const meta = ACTIVITY_META[d.activity]
          const pct = total > 0 ? Math.round((d.count / total) * 100) : 0
          return (
            <li key={d.activity} className="flex items-center gap-2.5 text-[13px]">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: meta.color }}
              />
              <span className="min-w-0 flex-1 truncate font-bold text-ink-2">
                {LEGEND_LABELS[d.activity]}
              </span>
              <span className="tabular font-extrabold text-ink">{d.count}</span>
              <span className="tabular w-8 text-right text-[11px] font-bold text-ink-3">
                {pct}%
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
