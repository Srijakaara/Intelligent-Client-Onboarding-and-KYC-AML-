import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { cn } from '../../lib/utils'

interface KpiCardProps {
  title: string
  baseline: number
  current: number
  target: number
  unit: string
  trend: { period: string; value: number }[]
  active?: boolean
  onClick?: () => void
}

export default function KpiCard({ title, baseline, current, target, unit, trend, active, onClick }: KpiCardProps) {
  const goingDown = target < baseline
  const progressPct = baseline === target ? 100 : Math.min(100, Math.max(0, ((baseline - current) / (baseline - target)) * 100))

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex flex-col rounded-2xl border p-4 text-left shadow-sm transition-colors',
        active ? 'border-navy-600 bg-navy-50' : 'border-[var(--border)] bg-[var(--surface)] hover:border-navy-300',
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)]">{title}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-2xl font-bold text-[var(--ink)]">
          {current}
          {unit === '%' || unit.startsWith('%') ? '%' : ` ${unit}`}
        </span>
        <span className="text-xs text-[var(--ink-muted)]">
          target {target}
          {unit === '%' || unit.startsWith('%') ? '%' : ` ${unit}`}
        </span>
      </div>
      <div className="mt-2 h-10 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend}>
            <defs>
              <linearGradient id={`kpi-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-navy-500)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--color-navy-500)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="value" stroke="var(--color-navy-600)" strokeWidth={2} fill={`url(#kpi-${title})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-navy-100">
        <div
          className={cn('h-full rounded-full', goingDown ? 'bg-success' : 'bg-navy-600')}
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </button>
  )
}
