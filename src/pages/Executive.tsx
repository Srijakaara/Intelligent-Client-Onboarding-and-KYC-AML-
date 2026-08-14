import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Timer, Bot, UserCheck } from 'lucide-react'
import cases from '../data/cases.json'
import epics from '../data/epics.json'
import executiveGoals from '../data/executiveGoals.json'
import type { OnboardingCase } from '../data/types'
import { useCaseStore } from '../store/useCaseStore'
import KpiCard from '../components/ui/KpiCard'
import SectionCard from '../components/ui/SectionCard'
import StatusBadge from '../components/ui/StatusBadge'
import { cn, timeAgo } from '../lib/utils'

const STATUS_COLORS: Record<string, string> = {
  'Auto Approved': 'var(--color-chart-green)',
  Approved: 'var(--color-chart-blue)',
  Pending: 'var(--color-chart-amber)',
  Exception: 'var(--color-chart-purple)',
  Rejected: 'var(--color-chart-red)',
}

const MANUAL_MINUTES = 42
const AI_ASSISTED_MINUTES = 11

function aiMinutesFor(c: OnboardingCase) {
  return c.mode === 'Auto' ? 0 : AI_ASSISTED_MINUTES
}

export default function Executive() {
  const [pillarFilter, setPillarFilter] = useState<string | null>(null)
  const statusOverrides = useCaseStore((s) => s.statusOverrides)

  const resolvedCases: OnboardingCase[] = useMemo(
    () => (cases as OnboardingCase[]).map((c) => ({ ...c, status: statusOverrides[c.id] ?? c.status })),
    [statusOverrides],
  )

  const chartData = useMemo(() => {
    return epics.map((epic) => {
      const epicCases = resolvedCases.filter((c) => c.pillarId === epic.id)
      const row: Record<string, string | number> = { pillar: epic.title }
      for (const status of Object.keys(STATUS_COLORS)) {
        row[status] = epicCases.filter((c) => c.status === status).length
      }
      return row
    })
  }, [resolvedCases])

  const autoApprovalRate = useMemo(() => {
    const decided = resolvedCases.filter((c) => c.status !== 'Pending')
    if (decided.length === 0) return 0
    return Math.round((decided.filter((c) => c.status === 'Auto Approved').length / decided.length) * 100)
  }, [resolvedCases])

  const recent = useMemo(
    () =>
      [...resolvedCases]
        .filter((c) => c.status !== 'Pending')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 8),
    [resolvedCases],
  )

  const hoursSaved = useMemo(() => {
    const decided = resolvedCases.filter((c) => c.status !== 'Pending')
    const autoResolved = decided.filter((c) => c.mode === 'Auto')
    const assisted = decided.filter((c) => c.mode !== 'Auto')
    const autoResolvedMinutes = autoResolved.length * MANUAL_MINUTES
    const assistedMinutes = assisted.length * (MANUAL_MINUTES - AI_ASSISTED_MINUTES)
    return {
      totalHours: (autoResolvedMinutes + assistedMinutes) / 60,
      autoResolvedHours: autoResolvedMinutes / 60,
      autoResolvedCount: autoResolved.length,
      assistedHours: assistedMinutes / 60,
      assistedCount: assisted.length,
    }
  }, [resolvedCases])

  const filteredGoals = pillarFilter ? executiveGoals.filter((g) => g.pillarId === pillarFilter) : executiveGoals

  return (
    <div>
      <h1 className="text-xl font-bold text-[var(--ink)]">Executive Dashboard</h1>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">Primary business KPIs for HYP-WM-002, refreshed live, with drill-down by pillar.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {executiveGoals.map((g) => (
          <KpiCard
            key={g.id}
            title={g.title}
            baseline={g.baseline}
            current={g.current}
            target={g.target}
            unit={g.unit}
            trend={g.trend}
            active={pillarFilter === g.pillarId}
            onClick={() => setPillarFilter(pillarFilter === g.pillarId ? null : g.pillarId)}
          />
        ))}
      </div>

      {pillarFilter && (
        <p className="mt-3 text-xs text-navy-700">
          Drilled into <span className="font-semibold">{epics.find((e) => e.id === pillarFilter)?.title}</span> &mdash; showing {filteredGoals.length} related KPI(s).{' '}
          <button className="underline" onClick={() => setPillarFilter(null)}>Clear</button>
        </p>
      )}

      <SectionCard title="Operator Hours Saved by AI" className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-navy-700">
            <Timer size={18} />
            Operator Hours Saved by AI
          </div>
          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">&bull; Accumulating daily</span>
        </div>
        <p className="mt-4 font-mono text-4xl font-bold text-[var(--ink)]">
          {hoursSaved.totalHours.toFixed(1)} <span className="text-lg font-semibold text-[var(--ink-muted)]">h</span>{' '}
          <span className="text-base font-normal text-[var(--ink-muted)]">saved this period</span>
        </p>
        <p className="mt-1 text-xs text-navy-700">&asymp; {Math.max(1, Math.round(hoursSaved.totalHours / 8))} working days freed from manual reconciliation</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-navy-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-navy-700">
              <Bot size={14} /> AI Auto-Resolved
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[var(--ink)]">{hoursSaved.autoResolvedHours.toFixed(1)}<span className="text-sm font-semibold text-[var(--ink-muted)]">h</span></p>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">{hoursSaved.autoResolvedCount} cases &mdash; zero ops involvement</p>
            <p className="mt-1 text-xs font-medium text-navy-700">AI handled end-to-end, no human touch needed</p>
          </div>
          <div className="rounded-xl bg-green-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-green-700">
              <UserCheck size={14} /> AI-Assisted Review
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[var(--ink)]">{hoursSaved.assistedHours.toFixed(1)}<span className="text-sm font-semibold text-[var(--ink-muted)]">h</span></p>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">{hoursSaved.assistedCount} cases &mdash; AI prepped, ops signed off</p>
            <p className="mt-1 text-xs font-medium text-green-700">Reconciliation done by AI, human gave final call</p>
          </div>
        </div>
      </SectionCard>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <SectionCard title="Live Auto-Approval Rate" className="lg:col-span-1">
          <p className="font-mono text-4xl font-bold text-[var(--ink)]">{autoApprovalRate}%</p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">of decided cases resolved via automated path, within the configured autonomy envelope.</p>
        </SectionCard>

        <SectionCard title="Decisions by Pillar & Outcome" className="lg:col-span-2">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="pillar" tick={{ fontSize: 11 }} interval={0} angle={-10} textAnchor="end" height={50} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                {Object.entries(STATUS_COLORS).map(([status, color]) => (
                  <Bar key={status} dataKey={status} stackId="a" fill={color} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Recently Completed Cases"
        description="Approved, Auto Approved & Rejected — tagged by AI vs. manual completion and time to complete."
        className="mt-5"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                <th className="py-2 pr-4">Case</th>
                <th className="py-2 pr-4">Partner</th>
                <th className="py-2 pr-4">Completed</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">AI / Manual &middot; Time</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((c) => {
                const isAuto = c.mode === 'Auto'
                const aiMinutes = aiMinutesFor(c)
                const saved = MANUAL_MINUTES - aiMinutes
                return (
                  <tr key={c.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-2 pr-4">
                      <p className="font-mono text-xs font-medium text-[var(--ink)]">{c.id}</p>
                      <p className="text-xs text-[var(--ink-muted)]">{epics.find((e) => e.id === c.pillarId)?.title}</p>
                    </td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{c.advisor}</td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{timeAgo(c.createdAt)}</td>
                    <td className="py-2 pr-4"><StatusBadge value={c.status} /></td>
                    <td className="py-2 pr-4">
                      {isAuto ? (
                        <span className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-700">AI &middot; 0 min</span>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap gap-1.5">
                            <span className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-700">With AI &middot; {aiMinutes} min</span>
                            <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', 'bg-navy-950 text-white')}>Without AI &middot; {MANUAL_MINUTES} min</span>
                          </div>
                          <span className="text-xs font-medium text-green-700">Saved {saved} min</span>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}
