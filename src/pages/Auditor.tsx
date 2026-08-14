import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import cases from '../data/cases.json'
import epics from '../data/epics.json'
import overrides from '../data/overrides.json'
import type { OnboardingCase, OverrideEntry } from '../data/types'
import { useCaseStore } from '../store/useCaseStore'
import StatusBadge from '../components/ui/StatusBadge'
import { cn } from '../lib/utils'

export default function Auditor() {
  const navigate = useNavigate()
  const [pillarFilter, setPillarFilter] = useState<string>('All')
  const statusOverrides = useCaseStore((s) => s.statusOverrides)
  const overrideLog = useCaseStore((s) => s.overrideLog)

  const allOverrides: OverrideEntry[] = useMemo(
    () => [...overrideLog, ...(overrides as OverrideEntry[])],
    [overrideLog],
  )

  const resolvedCases: OnboardingCase[] = useMemo(
    () => (cases as OnboardingCase[]).map((c) => ({ ...c, status: statusOverrides[c.id] ?? c.status })),
    [statusOverrides],
  )

  const decidedCases = resolvedCases.filter((c) => c.status !== 'Pending')

  const filtered = pillarFilter === 'All' ? decidedCases : decidedCases.filter((c) => c.pillarId === pillarFilter)

  function overrideCountFor(caseId: string) {
    return allOverrides.filter((o) => o.caseId === caseId).length
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-[var(--ink)]">Auditor Console</h1>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">Replay and verify any POC decision with full rationale and inputs.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPillarFilter('All')}
          className={cn(
            'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
            pillarFilter === 'All' ? 'bg-navy-950 text-white' : 'bg-navy-50 text-navy-700 hover:bg-navy-100',
          )}
        >
          All Pillars
        </button>
        {epics.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => setPillarFilter(e.id)}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
              pillarFilter === e.id ? 'bg-navy-950 text-white' : 'bg-navy-50 text-navy-700 hover:bg-navy-100',
            )}
          >
            {e.title}
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
              <th className="px-4 py-3">Case</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Pillar</th>
              <th className="px-4 py-3">Risk Tier</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3">Overrides</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id}
                onClick={() => navigate(`/auditor/${c.id}`)}
                className="cursor-pointer border-b border-[var(--border)] last:border-0 hover:bg-navy-50"
              >
                <td className="px-4 py-3 font-mono text-xs text-[var(--ink)]">{c.id}</td>
                <td className="px-4 py-3 font-medium text-[var(--ink)]">{c.clientName}</td>
                <td className="px-4 py-3 text-[var(--ink-muted)]">{epics.find((e) => e.id === c.pillarId)?.title ?? c.pillarId}</td>
                <td className="px-4 py-3"><StatusBadge value={c.riskTier} /></td>
                <td className="px-4 py-3"><StatusBadge value={c.status} /></td>
                <td className="px-4 py-3 font-mono text-xs text-[var(--ink-muted)]">{c.confidenceScore}%</td>
                <td className="px-4 py-3 text-[var(--ink-muted)]">{overrideCountFor(c.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
